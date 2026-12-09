'use server';

import { createClient } from '@/lib/supabase/server';
import { profileSchema } from '@/lib/validators/profile';
import { revalidatePath } from 'next/cache';

export async function updateProfile(formData: FormData) {
  // 1. Validaciones base con Zod
  const raw = Object.fromEntries(formData);
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  // 2. Obtenemos el perfil actual para saber su rol y su DNI actual
  const { data: currentProfile } = await supabase
    .from('profiles')
    .select('role, dni')
    .eq('id', user.id)
    .single();

  if (!currentProfile) return { error: 'Perfil no encontrado' };

  const updateData: Record<string, string | null | undefined> = { ...parsed.data };

  // Bloqueo de seguridad: Evitar cambios de rol
  delete updateData.role;
  delete updateData.verification_status;

  // 3. LÓGICA DE DNI (Solo para proveedores)
  if (currentProfile.role === 'provider') {
    const dniInput = formData.get('dni') as string;

    // Si el usuario YA TIENE un DNI guardado, bloqueamos cualquier intento de cambio
    if (currentProfile.dni && currentProfile.dni.trim() !== '') {
      delete updateData.dni; // Ignoramos el nuevo DNI
    }
    // Si el usuario NO TIENE DNI, validamos el nuevo que está enviando
    else {
      if (!dniInput || !/^\d{8}$/.test(dniInput)) {
        return { error: 'El DNI es obligatorio y debe tener exactamente 8 números.' };
      }

      // Verificamos que no exista duplicado en otro usuario
      const { data: existingDni } = await supabase
        .from('profiles')
        .select('id')
        .eq('dni', dniInput)
        .neq('id', user.id)
        .single();

      if (existingDni) {
        return { error: 'Este número de DNI ya se encuentra registrado por otro colero.' };
      }

      // Si todo está correcto, lo preparamos para guardar
      updateData.dni = dniInput;
    }
  }

  // 4. Guardar en base de datos
  const { error } = await supabase
    .from('profiles')
    .update(updateData)
    .eq('id', user.id);

  if (error) return { error: error.message };

  revalidatePath('/profile');
  revalidatePath('/dashboard');
  return { success: true };
}