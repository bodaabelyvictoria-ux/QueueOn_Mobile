import { z } from 'zod';
import { USER_ROLES } from '@/lib/types';

export const profileSchema = z.object({
  full_name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  role: z.enum(USER_ROLES.map((r) => r.value)),
  district_id: z.string().uuid('Distrito inválido').optional().nullable(),
  phone: z.string().regex(/^9\d{8}$/, 'Debe ser un número celular válido de 9 dígitos que empiece con 9'),
  // NUEVO: RF 2.1 - Permitir que pasen las URLs de las fotos
  dni_url: z.string().optional().nullable(),
  selfie_url: z.string().optional().nullable(),
});

export type ProfileInput = z.infer<typeof profileSchema>;