'use server';

import { createClient } from '@/lib/supabase/server';
import { createRequestSchema } from '@/lib/validators/request';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { RequestStatus } from '@/lib/types';

// --- NUEVO: RF 4.2 Esquema Regex para la Descripción Visual ---
const visualDescriptionSchema = z.string()
  .min(10, 'Describe tu vestimenta con más detalle (ej. Casaca roja y gorra negra)')
  .max(150, 'La descripción es muy larga')
  .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s,]+$/, 'PROHIBIDO: Solo se permiten letras y espacios. No uses números ni símbolos.');

export async function createRequest(formData: FormData) {
  const raw = Object.fromEntries(formData);
  const parsed = createRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  // --- NUEVO: RF 1.3 Bloqueo Operativo y Expulsión ---
  const { data: profile } = await supabase
    .from('profiles')
    .select('verification_status')
    .eq('id', user.id)
    .single();

  if (profile?.verification_status === 'blocked') {
    return { error: 'Usted no se encuentra actualmente activo para crear nuevas solicitudes. Para mayor información comuníquese con el administrador mediante el botón inferior izquierdo "Te ayudamos".' };
  }
  // --------------------------------------------------

  // RF 3.2: Buscar el precio seguro desde la base de datos usando UUIDs
  const { data: priceData, error: priceError } = await supabase
    .from('service_prices')
    .select('base_price, extra_block_price')
    .eq('service_id', parsed.data.service_id)
    .eq('district_id', parsed.data.district_id)
    .single();

  if (priceError || !priceData) {
    return { error: 'No se pudo determinar el precio para este servicio y distrito.' };
  }

  // RF 3.1 y 3.2: Mapeo explícito para mayor seguridad al insertar usando llaves foráneas
  const { error } = await supabase.from('queue_requests').insert({
    title: parsed.data.title,
    description: parsed.data.description || null,
    district_id: parsed.data.district_id,
    service_id: parsed.data.service_id,
    payment_method: parsed.data.payment_method,
    offered_compensation: priceData.base_price,
    requester_id: user.id,
    scheduled_start: parsed.data.scheduled_start,
    scheduled_end: null,
    estimated_duration: parsed.data.estimated_duration,
    additional_rate: priceData.extra_block_price,
  });

  if (error) return { error: error.message };

  redirect('/requests');
}

export async function updateRequestStatus(
  requestId: string,
  status: RequestStatus,
  providerId?: string,
  extraData?: Record<string, unknown>, // Para inyectar la descripción (u otros campos a futuro)
  requireCurrentStatus?: RequestStatus // El candado anti-colisiones
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const timestamps: Record<string, string> = {};
  const now = new Date().toISOString();

  if (status === 'accepted') timestamps.accepted_at = now;
  if (status === 'in_progress') timestamps.in_progress_at = now;
  if (status === 'completed') timestamps.completed_at = now;

  // 1. Armamos el paquete de datos a actualizar
  const updateData: Record<string, unknown> = { status, ...timestamps, ...extraData };
  if (providerId) updateData.provider_id = providerId;

  // 2. Preparamos la consulta base
  let query = supabase
    .from('queue_requests')
    .update(updateData)
    .eq('id', requestId);

  // 3. Si nos piden un candado de estado, se lo agregamos a la consulta
  if (requireCurrentStatus) {
    query = query.eq('status', requireCurrentStatus);
  }

  // 4. Ejecutamos la consulta final
  const { error } = await query;

  if (error) return { error: error.message };

  revalidatePath('/requests');
  revalidatePath(`/requests/${requestId}`);
  revalidatePath('/my-jobs');
  revalidatePath('/dashboard');
  revalidatePath('/admin/requests');
  return { success: true };
}

export async function cancelRequest(requestId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  // 1. Consultamos el estado actual
  const { data: request, error: fetchError } = await supabase
    .from('queue_requests')
    .select('status, requester_id, provider_id')
    .eq('id', requestId)
    .single();

  if (fetchError || !request) return { error: 'Solicitud no encontrada.' };

  // 2. Validamos permisos
  if (user.id !== request.requester_id && user.id !== request.provider_id) {
    return { error: 'No tienes permiso para cancelar esta solicitud.' };
  }

  // 3. MOTOR DE PENALIDADES (RF 5.3)
  // Si alguien intenta cancelar cuando ya está en progreso o finalizando...
  const isLateCancellation = ['open', 'accepted'].includes(request.status);

  if (isLateCancellation) {
    const { error: penaltyError } = await supabase
      .from('user_penalties')
      .insert({
        user_id: user.id, // Castigamos al usuario que disparó la acción
        request_id: requestId,
        reason: `Cancelación indebida de un servicio en estado: ${request.status}`
      });

    if (penaltyError) {
      console.error('Error al registrar penalidad:', penaltyError);
      return { error: 'Hubo un problema al procesar la cancelación.' };
    }
  }

  // 4. Ejecutamos la cancelación usando el actualizador con timestamps (RF 5.1)
  return updateRequestStatus(requestId, 'cancelled');
}

export async function acceptRequest(requestId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  // --- NUEVO: RF 2.2 Lógica de Bloqueo Operativo ---
  // 1. Verificación de perfil bloqueado/pendiente
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('verification_status')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) return { error: 'No se pudo verificar tu perfil.' };
  if (profile.verification_status === 'pending') return { error: 'Tu cuenta está en revisión. Sube tus documentos.' };
  if (profile.verification_status === 'blocked') return { error: 'Tu cuenta ha sido suspendida.' };

  // Solo acepta y bloquea la solicitud a su nombre
  return updateRequestStatus(
    requestId,
    'accepted',
    user.id,
    undefined, // extraData
    'open' // requireCurrentStatus (Candado de inmutabilidad)
  );
}

export async function markInProgress(requestId: string) {
  return updateRequestStatus(requestId, 'in_progress');
}

export async function markDone(requestId: string) {
  return updateRequestStatus(requestId, 'awaiting_confirmation');
}

// 170426 RF 5.2: Modificamos para recibir la evidencia opcional al finalizar
export async function confirmCompletion(requestId: string, formData?: FormData) {
  // Extraemos la ruta de la foto si el colero la subió
  const evidencePath = formData?.get('evidence_path') as string | null;

  return updateRequestStatus(
    requestId,
    'completed',
    undefined,
    evidencePath ? { evidence_photo_url: evidencePath } : undefined,
    'in_progress' // Candado de seguridad: solo se completa si estaba en progreso
  );
}

// --- NUEVO: RF 4.3 Actualización de Rango de Cola ---
export async function updateQueueRange(requestId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const queueRangeId = formData.get('queue_range_id') as string;
  if (!queueRangeId) return { error: 'Rango no seleccionado' };

  // 1. Validamos que el usuario que intenta actualizar sea realmente el colero asignado
  const { data: request } = await supabase
    .from('queue_requests')
    .select('provider_id')
    .eq('id', requestId)
    .single();

  if (request?.provider_id !== user.id) {
    return { error: 'No tienes permiso para actualizar esta cola.' };
  }

  // 2. Guardamos el nuevo rango
  const { error } = await supabase
    .from('queue_requests')
    .update({ queue_range_id: queueRangeId })
    .eq('id', requestId);

  if (error) return { error: error.message };

  // 3. Revalidamos para que el solicitante lo vea al instante al recargar
  revalidatePath(`/requests/${requestId}`);
  return { success: true };
}

// Función para Iniciar Trabajo (Ahora incluye Posición Inicial)
export async function startJob(requestId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  // 1. Extraer los datos en texto que manda el Frontend
  const visualDescription = formData.get('visual_description') as string;
  const evidencePath = formData.get('evidence_path') as string;
  const queueRangeId = formData.get('queue_range_id') as string; // <-- NUEVO: Extraemos el rango ID

  const parsedDescription = visualDescriptionSchema.safeParse(visualDescription);
  if (!parsedDescription.success) {
    return { error: parsedDescription.error.issues[0].message };
  }

  if (!evidencePath) return { error: 'Falta procesar la evidencia.' };
  if (!queueRangeId) return { error: 'Debes indicar tu posición inicial en la cola.' }; // <-- NUEVO: Validación

  // 2. REGLA DE NEGOCIO: Ventana de +/- 15 minutos
  const { data: request } = await supabase
    .from('queue_requests')
    .select('scheduled_start')
    .eq('id', requestId)
    .single();

  if (!request?.scheduled_start) return { error: 'Solicitud no encontrada.' };

  const scheduledTime = new Date(request.scheduled_start).getTime();
  const now = Date.now();
  const diffMinutes = (now - scheduledTime) / (1000 * 60);

  if (diffMinutes < -15 || diffMinutes > 15) {
    return { error: 'Solo puedes iniciar desde 15 min antes hasta 15 min después de la hora pactada.' };
  }

  // 3. Actualizar la base de datos
  return updateRequestStatus(
    requestId,
    'in_progress',
    user.id,
    {
      provider_visual_description: visualDescription,
      evidence_start_url: evidencePath,
      queue_range_id: queueRangeId // <-- NUEVO: Lo inyectamos en la base de datos
    },
    'accepted'
  );
}