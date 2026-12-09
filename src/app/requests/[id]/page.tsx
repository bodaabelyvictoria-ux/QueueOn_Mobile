import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/StatusBadge';
import { RatingForm } from '@/components/RatingForm';
import { RequestActions } from './RequestActions';
import { ESTIMATED_DURATIONS, PAYMENT_METHODS } from '@/lib/types';
import type { Rating } from '@/lib/types';
import { formatLimaDate } from '@/lib/utils/date';
import { calculateCompensation } from '@/lib/utils/compensation';
import { getQueueRanges } from '@/app/actions/catalogs'; // <-- NUEVO IMPORT

export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: request } = await supabase
    .from('queue_requests')
    .select('*, service:services(name), district:districts(name), queue_range_rel:queue_ranges(range_label)')
    .eq('id', id)
    .single();

  if (!request) notFound();

  const [
    { data: profile },
    { data: rating },
    queueRanges,
    providerResponse
  ] = await Promise.all([
    supabase.from('profiles').select('role').eq('id', user.id).single(),
    supabase.from('ratings').select('*').eq('request_id', id).single(),
    getQueueRanges(),
    request.provider_id
      ? supabase.from('profiles').select('full_name, selfie_url').eq('id', request.provider_id).single()
      : Promise.resolve({ data: null, error: null })
  ]);

  let providerData = null;
  if (providerResponse && !providerResponse.error) {
    providerData = providerResponse.data;
  }

  const duration = ESTIMATED_DURATIONS.find((d) => d.value === request.estimated_duration);
  const payment = PAYMENT_METHODS.find((p) => p.value === request.payment_method);

  // Buscar label del rango dinámico desde la relación SQL o buscarlo en memoria
  const queueRangeLabel = request.queue_range_rel?.range_label || queueRanges.find((r) => r.id === request.queue_range_id)?.range_label || 'Desconocido';

  const isRequester = user.id === request.requester_id;
  const isProvider = user.id === request.provider_id;

  // Verificamos si el trabajo ya inició para la UI (textos y fechas)
  const isStarted = ['in_progress', 'awaiting_confirmation', 'completed'].includes(request.status);

  // Guardamos la tarifa extra por bloque para mostrarla en el recibo
  const additionalRatePerBlock = Number(request.additional_rate || 0);
  const {
    baseCompensation,
    extraCompensation,
    totalCompensation,
    extraBlocks,
    isEstimated
  } = calculateCompensation(request);
  const showAdditional = extraBlocks > 0;

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-8">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle>{request.title}</CardTitle>
            <span className="text-xs text-slate-400 font-mono">ID: {request.id}</span>
          </div>
          <StatusBadge status={request.status} />
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Fila del Colero (Si ya aceptó) */}
          {request.provider_id && providerData && (
            <div className="flex items-center justify-between bg-slate-50 p-3 rounded-md border border-slate-200">
              <div className="flex items-center gap-3">
                {/* CÍRCULO DE LA FOTO DEL COLERO */}
                <div className="h-11 w-11 rounded-full overflow-hidden bg-slate-200 border-2 border-white shadow-sm flex items-center justify-center shrink-0">
                  {providerData.selfie_url ? (
                    <Image
                      src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/provider_documents/${providerData.selfie_url}`}
                      className="h-full w-full object-cover"
                      alt="Selfie del Colero"
                      width={44}
                      height={44}
                    />
                  ) : (
                    <span className="text-slate-500 font-bold text-lg">
                      {providerData.full_name?.charAt(0).toUpperCase() || 'C'}
                    </span>
                  )}
                </div>

                <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Colero Asignado</span>
                  <span className="text-sm font-bold text-blue-700 uppercase">
                    {providerData.full_name || 'Cargando...'}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Distrito</p>
              <p>{request.district?.name || 'Desconocido'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Servicio</p>
              <p>{request.service?.name || 'Desconocido'}</p>
            </div>

            {/* SECCIÓN ACTUALIZADA: Historial de Fechas */}
            {request.scheduled_start && (
              <div>
                <p className="text-muted-foreground">Fecha/Hora inicio solicitado</p>
                <p>{formatLimaDate(request.scheduled_start)}</p>
              </div>
            )}

            {request.in_progress_at && (
              <div>
                <p className="text-muted-foreground">Fecha/Hora Inicio de Cola</p>
                <p>{formatLimaDate(request.in_progress_at)}</p>
              </div>
            )}

            {request.completed_at && (
              <div>
                <p className="text-muted-foreground">Fecha/Hora Fin de Cola</p>
                <p>{formatLimaDate(request.completed_at)}</p>
              </div>
            )}

            {duration?.label && !isStarted && (
              <div>
                <p className="text-muted-foreground">Duración Estimada</p>
                <p>{duration?.label}</p>
              </div>
            )}

            <div>
              <p className="text-muted-foreground">Método de Pago</p>
              <p>{payment?.label}</p>
            </div>
          </div>

          {isStarted && request.queue_range_id && (
            <div className="bg-amber-50 p-3 rounded-md border border-amber-200 mt-4">
              <p className="text-amber-800 text-xs font-bold uppercase mb-1">
                📍 Rango de posición en cola
              </p>
              <p className="font-semibold text-amber-900 text-lg">{queueRangeLabel}</p>
            </div>
          )}

          {/* SECCIÓN FINANCIERA REDISEÑADA CON LA NUEVA FUNCIÓN */}
          <div className="border-t border-slate-100 pt-4 mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Compensación Base</p>
              <p>S/ {baseCompensation.toFixed(2)}</p>
            </div>

            {showAdditional && (
              <div>
                <p className="text-muted-foreground">
                  Compensación Adicional {isEstimated && <span className="text-xs text-amber-600">(Estimada)</span>}
                </p>
                <p className="font-bold text-red-600">
                  + S/ {extraCompensation.toFixed(2)}
                  <span className="block text-[11px] text-muted-foreground font-normal mt-0.5">
                    ({extraBlocks} bloque{extraBlocks !== 1 ? 's' : ''} de 30 min x S/ {additionalRatePerBlock.toFixed(2)})
                  </span>
                </p>
              </div>
            )}

            <div className="col-span-2 bg-slate-50 p-3 rounded-md mt-1 flex justify-between items-center border border-slate-200">
              <p className="text-slate-700 font-semibold text-base">
                {request.status === 'completed' ? 'Compensación Final' : isEstimated ? 'Compensación Estimada' : 'Compensación Actual'}
              </p>
              <p className="font-black text-xl text-slate-900">S/ {totalCompensation.toFixed(2)}</p>
            </div>
          </div>

          {request.description && (
            <div className="pt-2">
              <p className="text-muted-foreground text-sm">Descripción</p>
              <p className="text-sm mt-1">{request.description}</p>
            </div>
          )}

          {request.provider_visual_description && (
            <div className="bg-blue-50/50 p-3 rounded-md border border-blue-100 mt-2">
              <p className="text-blue-800 text-xs font-bold uppercase mb-1">
                👕 Vestimenta del Colero
              </p>
              <p>{request.provider_visual_description}</p>
            </div>
          )}

          {/* Mostrar Evidencia de Inicio */}
          {request.evidence_start_url && (
            <div className="pt-2 border-t border-slate-100 mt-4">
              <p className="text-muted-foreground text-sm font-semibold mb-2 mt-2">📸 Evidencia de Llegada</p>
              <Image
                src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/service_evidences/${request.evidence_start_url}`}
                alt="Evidencia inicio"
                width={600}
                height={400}
                className="w-full h-auto max-h-96 object-contain rounded-md bg-slate-100 border border-slate-200"
                priority
              />
            </div>
          )}
          {/* Mostrar Evidencia de Finalización */}
          {request.evidence_photo_url && (
            <div className="pt-2">
              <p className="text-muted-foreground text-sm font-semibold mb-2">🏁 Evidencia de Cierre de Servicio</p>
              <Image
                src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/service_evidences/${request.evidence_photo_url}`}
                alt="Evidencia finalización"
                width={600}
                height={400}
                className="w-full h-auto max-h-96 object-contain rounded-md bg-slate-100 border border-slate-200"
              />
            </div>
          )}

          <RequestActions
            requestId={request.id}
            status={request.status}
            isRequester={isRequester}
            isProvider={isProvider}
            userRole={profile?.role || 'requester'}
            scheduledStart={request.scheduled_start}
            queueRangeId={request.queue_range_id}
            queueRanges={queueRanges}
          />

          {request.status === 'completed' && isRequester && !rating && request.provider_id && (
            <div className="pt-4 border-t">
              <h3 className="font-semibold mb-2">Califica a este proveedor</h3>
              <RatingForm requestId={request.id} providerId={request.provider_id} />
            </div>
          )}

          {rating && (
            <div className="pt-4 border-t">
              <h3 className="font-semibold mb-1">Calificación</h3>
              <p className="text-yellow-500">{'★'.repeat((rating as Rating).stars)}{'☆'.repeat(5 - (rating as Rating).stars)}</p>
              {(rating as Rating).comment && <p className="text-sm mt-1">{(rating as Rating).comment}</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}