import type { Database } from './database.types';

export type UserRole = Database['public']['Enums']['user_role'];
export type RequestStatus = Database['public']['Enums']['request_status'];

export type Profile = Database['public']['Tables']['profiles']['Row'] & { district_id?: string | null };
export type QueueRequestBase = Database['public']['Tables']['queue_requests']['Row'];
export type QueueRequest = Omit<QueueRequestBase, 'category' | 'district' | 'queue_range'> & {
  district_id: string;
  service_id: string;
  queue_range_id: string | null;
};
export type QueueRequestWithRelations = QueueRequest & {
  service?: { name: string } | null;
  district?: { name: string } | null;
  queue_range?: { range_label: string; min_people?: number; max_people?: number } | null;
};
export type Rating = Database['public']['Tables']['ratings']['Row'];

export type PaymentMethod = Database['public']['Enums']['payment_method_enum'];
export type PaymentStatus = Database['public']['Enums']['payment_status_enum'];

// ==========================================
// NUEVOS ALIAS (Catálogos Dinámicos)
// ==========================================
export type District = Database['public']['Tables']['districts']['Row'];
export type Service = Database['public']['Tables']['services']['Row'];
export type QueueRange = Database['public']['Tables']['queue_ranges']['Row'];
export type ServicePrice = Database['public']['Tables']['service_prices']['Row'];

export const STATUS: { value: RequestStatus; label: string }[] = [
  { value: 'open', label: 'Abierto' },
  { value: 'accepted', label: 'Aceptado' },
  { value: 'in_progress', label: 'En Progreso' },
  { value: 'completed', label: 'Completado' },
  { value: 'cancelled', label: 'Cancelado' },
];



// 260326 se añaden las opciones de duracion estimada, para el formulario de crear solicitud
export const ESTIMATED_DURATIONS: { value: EstimatedDuration; label: string }[] = [
  { value: '1_hour', label: 'Al menos 01 hora' },
  { value: '2_hours', label: 'Hasta 2 horas' },
  { value: '4_hours', label: 'Hasta 4 horas' },
  { value: '6_hours', label: 'Hasta 6 horas' },
  { value: '8_hours', label: 'Hasta 8 horas' },
  { value: '8_plus_hours', label: 'Más de 8 horas (servicio extendido)' },
];

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'yape', label: 'Yape' },
  { value: 'plin', label: 'Plin' },
  { value: 'cash', label: 'Efectivo' }
];

export type VerificationStatus = Database['public']['Enums']['verification_status_enum'];
export type EstimatedDuration = Database['public']['Enums']['estimated_duration_enum'];

export const USER_ROLES: { value: UserRole; label: string }[] = [
  { value: 'requester', label: 'Solicitante' },
  { value: 'provider', label: 'Proveedor' },
  { value: 'admin', label: 'Administrador' },
];