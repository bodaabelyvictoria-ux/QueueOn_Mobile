'use server';

import { createClient } from '@/lib/supabase/server';
import { ratingSchema } from '@/lib/validators/rating';
import { revalidatePath } from 'next/cache';

export async function createRating(formData: FormData) {
  const raw = Object.fromEntries(formData);
  const parsed = ratingSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const { error } = await supabase.from('ratings').insert({
    ...parsed.data,
    requester_id: user.id,
  });

  if (error) return { error: error.message };

  revalidatePath(`/requests/${parsed.data.request_id}`);
  revalidatePath('/profile');
  return { success: true };
}
