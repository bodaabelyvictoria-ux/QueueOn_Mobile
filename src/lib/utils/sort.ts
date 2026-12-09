import type { QueueRequest, RequestStatus } from '@/lib/types';

// Mapeamos cada estado a un nivel de prioridad (1 es el más alto/primero en la lista)
const STATUS_PRIORITY: Record<RequestStatus, number> = {
  open: 1,
  accepted: 2,
  in_progress: 3,
  awaiting_confirmation: 4, // (Por si el colero ya marcó hecho pero el cliente no confirma)
  completed: 5,
  cancelled: 6,
};

export function sortRequestsByStatus(requests: QueueRequest[]): QueueRequest[] {
  // Creamos una copia del array para no mutar el original
  return [...requests].sort((a, b) => {
    const rankA = STATUS_PRIORITY[a.status] || 99;
    const rankB = STATUS_PRIORITY[b.status] || 99;

    // 1. Criterio principal: Ordenar por nuestro diccionario de estados
    if (rankA !== rankB) {
      return rankA - rankB;
    }

    // 2. Criterio secundario: Si dos solicitudes tienen el MISMO estado (ej. ambas están 'open'),
    // mostramos la más reciente primero.
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}