'use server';

import { createClient } from '@/lib/supabase/server';
import { unstable_cache, revalidateTag } from 'next/cache';
import { SupabaseClient, createClient as createAnonClient } from '@supabase/supabase-js';
import { z } from 'zod';
import {
  ServiceSchema,
  ServicePriceSchema,
  DistrictSchema,
  QueueRangeSchema
} from '@/lib/validators/catalogs';

// Cliente anónimo puro para funciones cacheadas (evita el error de cookies() en Next.js)
function getAnonClient() {
  return createAnonClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// ==========================================
// TAREA 2.1: READ ACTIONS (CLIENTES)
// ==========================================
// Se implementa inestabilidad de caché (unstable_cache) y etiquetado para revalidación 
// desde las funciones de mutación. Solo leen registros con is_active = true.

const getDistrictsCached = unstable_cache(
  async () => {
    const supabase = getAnonClient();
    const { data, error } = await supabase
      .from('districts')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) throw new Error(error.message);
    return data;
  },
  ['districts-active'],
  { tags: ['districts'] }
);

export async function getDistricts() {
  return getDistrictsCached();
}

const getServicesCached = unstable_cache(
  async () => {
    const supabase = getAnonClient();
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) throw new Error(error.message);
    return data;
  },
  ['services-active'],
  { tags: ['services'] }
);

export async function getServices() {
  return getServicesCached();
}

const getQueueRangesCached = unstable_cache(
  async () => {
    const supabase = getAnonClient();
    const { data, error } = await supabase
      .from('queue_ranges')
      .select('*')
      .eq('is_active', true)
      .order('min_people', { ascending: true });

    if (error) throw new Error(error.message);
    return data;
  },
  ['queue-ranges-active'],
  { tags: ['queue-ranges'] }
);

export async function getQueueRanges() {
  return getQueueRangesCached();
}

const getServicePricesCached = unstable_cache(
  async () => {
    const supabase = getAnonClient();
    const { data, error } = await supabase
      .from('service_prices')
      .select('*, service:services(slug, name), district:districts(slug, name)')
      .eq('is_active', true);

    if (error) throw new Error(error.message);
    return data;
  },
  ['service-prices-active'],
  { tags: ['service-prices'] }
);

export async function getServicePrices() {
  return getServicePricesCached();
}

// ==========================================
// ADMIN READ ACTIONS (SIN CACHÉ, CARGA TODOS INCLUYENDO INACTIVOS)
// ==========================================

export async function getAdminDistricts() {
  const supabase = await createClient();
  await checkAdminRole(supabase);
  const { data, error } = await supabase.from('districts').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function getAdminServices() {
  const supabase = await createClient();
  await checkAdminRole(supabase);
  const { data, error } = await supabase.from('services').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function getAdminQueueRanges() {
  const supabase = await createClient();
  await checkAdminRole(supabase);
  const { data, error } = await supabase.from('queue_ranges').select('*').order('min_people', { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

export async function getAdminServicePrices() {
  const supabase = await createClient();
  await checkAdminRole(supabase);
  const { data, error } = await supabase
    .from('service_prices')
    .select('*, service:services(slug, name), district:districts(slug, name)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

// ==========================================
// TAREA 2.2: MUTATION ACTIONS (ADMIN)
// ==========================================

async function checkAdminRole(supabase: SupabaseClient) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('No autenticado');

  // Verificamos el rol de admin en la tabla perfiles
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') {
    throw new Error('Permisos insuficientes. Se requiere rol de administrador.');
  }
}

// -------- SERVICIOS --------
export async function createService(payload: z.infer<typeof ServiceSchema>) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const parsed = ServiceSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.format() };

  const { error } = await supabase.from('services').insert([parsed.data]);
  if (error) return { error: error.message };

  revalidateTag('services', 'default');
  return { success: true };
}

export async function updateService(id: string, payload: z.infer<typeof ServiceSchema>) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const parsed = ServiceSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.format() };

  const { error } = await supabase.from('services').update(parsed.data).eq('id', id);
  if (error) return { error: error.message };

  revalidateTag('services', 'default');
  return { success: true };
}

export async function toggleServiceStatus(id: string, currentStatus: boolean) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const { error } = await supabase.from('services').update({ is_active: !currentStatus }).eq('id', id);
  if (error) return { error: error.message };

  revalidateTag('services', 'default');
  return { success: true };
}

// -------- DISTRITOS --------
export async function createDistrict(payload: z.infer<typeof DistrictSchema>) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const parsed = DistrictSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.format() };

  const { error } = await supabase.from('districts').insert([parsed.data]);
  if (error) return { error: error.message };

  revalidateTag('districts', 'default');
  return { success: true };
}

export async function updateDistrict(id: string, payload: z.infer<typeof DistrictSchema>) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const parsed = DistrictSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.format() };

  const { error } = await supabase.from('districts').update(parsed.data).eq('id', id);
  if (error) return { error: error.message };

  revalidateTag('districts', 'default');
  return { success: true };
}

export async function toggleDistrictStatus(id: string, currentStatus: boolean) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const { error } = await supabase.from('districts').update({ is_active: !currentStatus }).eq('id', id);
  if (error) return { error: error.message };

  revalidateTag('districts', 'default');
  return { success: true };
}

// -------- RANGOS DE FILA (QUEUE RANGES) --------
export async function createQueueRange(payload: z.infer<typeof QueueRangeSchema>) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const parsed = QueueRangeSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.format() };

  const { error } = await supabase.from('queue_ranges').insert([parsed.data]);
  if (error) return { error: error.message };

  revalidateTag('queue-ranges', 'default');
  return { success: true };
}

export async function updateQueueRange(id: string, payload: z.infer<typeof QueueRangeSchema>) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const parsed = QueueRangeSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.format() };

  const { error } = await supabase.from('queue_ranges').update(parsed.data).eq('id', id);
  if (error) return { error: error.message };

  revalidateTag('queue-ranges', 'default');
  return { success: true };
}

export async function toggleQueueRangeStatus(id: string, currentStatus: boolean) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const { error } = await supabase.from('queue_ranges').update({ is_active: !currentStatus }).eq('id', id);
  if (error) return { error: error.message };

  revalidateTag('queue-ranges', 'default');
  return { success: true };
}

// -------- PRECIOS DE SERVICIOS (MATRIZ) --------
export async function createServicePrice(payload: z.infer<typeof ServicePriceSchema>) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const parsed = ServicePriceSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.format() };

  const { error } = await supabase.from('service_prices').insert([parsed.data]);
  if (error) {
    if (error.message.includes('duplicate key value') || error.code === '23505') {
      return { error: 'Ya existe un precio configurado para este Servicio y Distrito. Por favor, edite el registro existente.' };
    }
    return { error: error.message };
  }

  revalidateTag('service-prices', 'default');
  return { success: true };
}

export async function updateServicePrice(id: string, payload: z.infer<typeof ServicePriceSchema>) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const parsed = ServicePriceSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.format() };

  const { error } = await supabase.from('service_prices').update(parsed.data).eq('id', id);
  if (error) return { error: error.message };

  revalidateTag('service-prices', 'default');
  return { success: true };
}

export async function toggleServicePriceStatus(id: string, currentStatus: boolean) {
  const supabase = await createClient();
  await checkAdminRole(supabase);

  const { error } = await supabase.from('service_prices').update({ is_active: !currentStatus }).eq('id', id);
  if (error) return { error: error.message };

  revalidateTag('service-prices', 'default');
  return { success: true };
}