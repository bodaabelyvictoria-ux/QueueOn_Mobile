import { z } from 'zod';

export const ServiceSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio'),
  slug: z.string().min(1, 'El slug es obligatorio'),
  is_active: z.boolean().default(true),
});

export const ServicePriceSchema = z.object({
  service_id: z.string().uuid(),
  district_id: z.string().uuid(),
  base_price: z.coerce.number().min(0, 'El precio base no puede ser negativo'),
  extra_block_price: z.coerce.number().min(0, 'El precio de bloque extra no puede ser negativo'),
  is_active: z.boolean().default(true),
});

export const DistrictSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio'),
  slug: z.string().min(1, 'El slug es obligatorio'),
  is_active: z.boolean().default(true),
});

export const QueueRangeSchema = z.object({
  range_label: z.string().min(1, 'La etiqueta es obligatoria'),
  slug: z.string().min(1, 'El slug es obligatorio'),
  min_people: z.coerce.number().min(0),
  max_people: z.coerce.number().nullable().optional(),
  is_active: z.boolean().default(true),
});
