'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { VerificationStatus, RequestStatus } from '@/lib/types';

export async function updateProviderStatus(providerId: string, newStatus: VerificationStatus) {
  const supabase = await createClient();

  // 1. Doble validación de seguridad: Verificar quien ejecuta esto es realmente un admin
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (adminProfile?.role !== 'admin') {
    return { error: 'Acceso denegado. No eres administrador.' };
  }

  // 2. Actualizar el estado del proveedor
  const { error } = await supabase
    .from('profiles')
    .update({ verification_status: newStatus })
    .eq('id', providerId);

  if (error) return { error: error.message };

  revalidatePath('/admin', 'layout');
  return { success: true };
}

export async function overrideRequestStatus(requestId: string, newStatus: RequestStatus) {
  const supabase = await createClient();

  // 1. Verificamos que sea un admin
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (adminProfile?.role !== 'admin') return { error: 'Acceso denegado.' };

  // 2. Forzamos el cambio de estado (Override)
  const { error } = await supabase
    .from('queue_requests')
    .update({ status: newStatus })
    .eq('id', requestId);

  if (error) return { error: error.message };

  revalidatePath('/admin/requests');
  revalidatePath(`/requests/${requestId}`); // Actualizamos también la vista del cliente
  return { success: true };
}

// 040426 Edición Excepcional de Vestimenta (Soporte) ---
export async function editVisualDescription(requestId: string, formData: FormData) {
  const supabase = await createClient();

  // 1. Verificamos que sea un admin
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (adminProfile?.role !== 'admin') return { error: 'Acceso denegado.' };

  // 2. Extraemos el nuevo texto
  const newDescription = formData.get('visual_description') as string;
  if (!newDescription || newDescription.trim().length < 5) {
    return { error: 'La descripción es muy corta.' };
  }

  // 3. Forzamos la actualización saltándonos las reglas del colero
  const { error } = await supabase
    .from('queue_requests')
    .update({ provider_visual_description: newDescription.trim() })
    .eq('id', requestId);

  if (error) return { error: error.message };

  // 4. Revalidamos para que el solicitante lo vea al recargar su pantalla
  revalidatePath('/admin/requests');
  revalidatePath(`/requests/${requestId}`);
  return { success: true };
}

export async function getProviderDocumentSignedUrl(filePath: string) {
  const supabase = await createClient();

  // 1. Verificamos que sea un admin
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (adminProfile?.role !== 'admin') return { error: 'Acceso denegado.' };

  // 2. Generamos la URL firmada (expira en 1 hora = 3600 seg)
  const { data, error } = await supabase.storage
    .from('provider_documents')
    .createSignedUrl(filePath, 3600);

  if (error) return { error: error.message };

  return { signedUrl: data?.signedUrl || null };
}