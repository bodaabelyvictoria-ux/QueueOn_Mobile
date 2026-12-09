import { z } from 'zod';
import { ESTIMATED_DURATIONS, PAYMENT_METHODS } from '@/lib/types';

export const createRequestSchema = z.object({
  title: z.string().min(1, 'El título es obligatorio').max(200),
  district_id: z.string().uuid('Distrito inválido'),
  service_id: z.string().uuid('Servicio inválido'),
  description: z.string().optional(),
  estimated_duration: z.enum(ESTIMATED_DURATIONS.map((g) => g.value)),
  scheduled_start: z.string().optional(),
  scheduled_end: z.string().optional().nullable(),
  offered_compensation: z.coerce.number().min(0, 'La compensación debe ser positiva'),
  payment_method: z.enum(PAYMENT_METHODS.map((p) => p.value)),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;