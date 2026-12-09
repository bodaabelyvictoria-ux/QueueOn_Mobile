import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/StatusBadge';
import type { QueueRequestWithRelations } from '@/lib/types';
import { ESTIMATED_DURATIONS } from '@/lib/types';
import { formatLimaDate } from '@/lib/utils/date';
import { calculateCompensation } from '@/lib/utils/compensation'; // <-- NUEVO

export function RequestCard({ request }: { request: QueueRequestWithRelations }) {
  const duration = ESTIMATED_DURATIONS.find((d) => d.value === request.estimated_duration);
  const { totalCompensation: currentTotal } = calculateCompensation(request);
  const horaInicioReal = formatLimaDate(request.in_progress_at);

  return (
    <Link href={`/requests/${request.id}`}>
      <Card className="hover:shadow-md transition-shadow">

        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">{request.title}</CardTitle>
          <StatusBadge status={request.status} />
        </CardHeader>

        <CardContent className="space-y-1 text-sm text-muted-foreground">
          <p>{request.district?.name || 'Distrito'} &middot; {request.service?.name || 'Servicio'}</p>

          {/* Fila: Fecha de inicio solicitado y Duración estimada */}
          <div className="flex justify-between items-center">
            <span className="font-medium text-slate-700 flex-2">
              {formatLimaDate(request.scheduled_start)}
            </span>
            <span className='flex-1'>{duration?.label ? `${duration.label.toLowerCase()} aprox de cola` : '---'}</span>
          </div>

          {/* Compensación Estimada Total */}
          <p className="font-semibold text-foreground">
            S/ {currentTotal.toFixed(2)}
          </p>

          {/* Footer: Hora de inicio real con el formato estándar completo */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-3 mt-2 border-t border-slate-100 gap-1">
            <span className="font-medium text-slate-800">Hora inicio del servicio:</span>
            <span className="font-medium text-slate-700">{horaInicioReal}</span>
          </div>

        </CardContent>
      </Card>
    </Link>
  );
}