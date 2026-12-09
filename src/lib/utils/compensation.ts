import { RequestStatus, QueueRequestBase } from '../types';

export type CompensationInput = Partial<
  Pick<QueueRequestBase, 'offered_compensation' | 'additional_rate' | 'status' | 'in_progress_at' | 'completed_at' | 'estimated_duration'>
>;

export function calculateCompensation(request: CompensationInput) {
  const baseCompensation = Number(request.offered_compensation || 0);
  const additionalRatePerBlock = Number(request.additional_rate || 0);

  let extraCompensation = 0;
  let extraBlocks = 0;
  let isEstimated = false;

  const isStarted = request.status 
    ? (['in_progress', 'awaiting_confirmation', 'completed'] as RequestStatus[]).includes(request.status) 
    : false;

  // Si la solicitud aún no ha iniciado (o no tiene estado) y tenemos una estimación,
  // calculamos la compensación basándonos en la duración estimada.
  if (!isStarted && request.estimated_duration) {
    isEstimated = true;
    let diffMinutes = 60; // Por defecto 1 hora

    switch (request.estimated_duration) {
      case '1_hour': diffMinutes = 60; break;
      case '2_hours': diffMinutes = 120; break;
      case '4_hours': diffMinutes = 240; break;
      case '6_hours': diffMinutes = 360; break;
      case '8_hours': diffMinutes = 480; break;
      case '8_plus_hours': diffMinutes = 600; break; // Asumimos 10 horas para el cálculo de más de 8 horas
    }

    if (diffMinutes > 60 && additionalRatePerBlock > 0) {
      extraBlocks = Math.ceil((diffMinutes - 60) / 30);
      extraCompensation = additionalRatePerBlock * extraBlocks;
    }
  } else {
    // Lógica original basada en tiempo real
    if (isStarted && request.in_progress_at) {
      const startTime = new Date(request.in_progress_at).getTime();
      let endTime = new Date().getTime(); // Reloj corriendo por defecto con la hora actual

      // Si ya terminó, congelamos el reloj en el momento exacto en que se tomó la foto final
      if (request.status && (['awaiting_confirmation', 'completed'] as RequestStatus[]).includes(request.status) && request.completed_at) {
        endTime = new Date(request.completed_at).getTime();
      }

      const diffMinutes = (endTime - startTime) / (1000 * 60);

      // REGLA DE NEGOCIO: Los primeros 60 minutos son gratis (cubiertos por la base)
      if (diffMinutes > 60 && additionalRatePerBlock > 0) {
        // Calculamos cuántos bloques de 30 mins han pasado DESPUÉS de la primera hora
        extraBlocks = Math.ceil((diffMinutes - 60) / 30);
        extraCompensation = additionalRatePerBlock * extraBlocks;
      }
    }
  }

  const totalCompensation = baseCompensation + extraCompensation;

  return {
    baseCompensation,
    extraCompensation,
    totalCompensation,
    extraBlocks,
    isEstimated
  };
}