'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { loginSchema, registerSchema } from '@/lib/validators/auth';

export async function login(formData: FormData) {
  const raw = Object.fromEntries(formData);
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: error.message };
  }

  redirect('/dashboard');
}

export async function register(formData: FormData) {
  const raw = Object.fromEntries(formData);
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }
  const userRole = parsed.data.role;
  const initialStatus = userRole === 'provider' ? 'pending' : 'validated';

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.full_name,
        phone: parsed.data.phone,
        role: userRole,
        verification_status: initialStatus
      },
    },
  });

  if (error) {
    return { error: error.message };
  }
  // NUEVO: Detectar el "falso éxito" de Supabase cuando el correo ya existe
  if (data?.user && data.user.identities && data.user.identities.length === 0) {
    return { error: 'already registered' };
  }

  // redirect('/profile');
  return { success: true };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/auth');
}

export async function resetPassword(formData: FormData) {
  const email = formData.get('email') as string;
  if (!email) return { error: 'Se requiere un correo electrónico.' };

  const supabase = await createClient();

  // Usamos el host de headers para armar la URL de callback
  const { headers } = await import('next/headers');
  const headersList = await headers();
  const host = headersList.get('host') || 'localhost:3000';

  // Detecta si estamos en localhost O en una IP local (como 192.168.x.x)
  const isLocal = host.includes('localhost') || host.match(/^\d{1,3}\./);
  const protocol = isLocal ? 'http' : 'https';

  const origin = `${protocol}://${host}`;

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/auth/update-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function updatePassword(formData: FormData) {
  const password = formData.get('password') as string;
  if (!password || password.length < 6) {
    return { error: 'La contraseña debe tener al menos 6 caracteres.' };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: error.message };
  }

  // Cerrar la sesión del usuario (quitar login)
  await supabase.auth.signOut();

  // Redirigir a la página de login (o principal) con un parámetro seguro
  redirect('/auth?success=password-updated');
}
