import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Correo electrónico inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

export const registerSchema = z.object({
  email: z.string().email('Formato de correo electrónico inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  full_name: z.string().min(3, 'El nombre completo debe tener al menos 3 caracteres').trim(),
  phone: z.string().regex(/^9\d{8}$/, 'Debe ser un número celular válido de 9 dígitos que empiece con 9'),
  role: z.enum(['requester', 'provider']),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
