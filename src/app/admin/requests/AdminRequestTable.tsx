'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { overrideRequestStatus, editVisualDescription } from '@/app/actions/admin';
import type { QueueRequestWithRelations, RequestStatus } from '@/lib/types';
import { STATUS } from '@/lib/types';
import { calculateCompensation } from '@/lib/utils/compensation'; // <-- NUEVO
import { formatLimaDate } from '@/lib/utils/date';

type ExtendedQueueRequest = QueueRequestWithRelations & {
  requester?: { full_name: string; phone: string | null } | null;
  provider?: { full_name: string; phone: string | null } | null;
};

function formatServiceDuration(startAt: string | null, endAt: string | null) {
  if (!startAt) return null;
  const start = new Date(startAt).getTime();
  const end = endAt ? new Date(endAt).getTime() : Date.now();
  const diffMinutes = Math.max(0, Math.floor((end - start) / (1000 * 60)));
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  let result = '';
  if (hours > 0) result += `${hours}h `;
  result += `${minutes}m`;

  if (!endAt) result += ' (en curso)';

  return result.trim();
}

export function AdminRequestTable({ requests }: { requests: ExtendedQueueRequest[] }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOverride(id: string, formData: FormData) {
    const newStatus = formData.get('new_status') as RequestStatus;
    if (!newStatus) return;

    setLoadingId(id);
    startTransition(async () => {
      await overrideRequestStatus(id, newStatus);
      setLoadingId(null);
    });
  }

  function handleEditDescription(id: string, formData: FormData) {
    setLoadingId(id);
    startTransition(async () => {
      await editVisualDescription(id, formData);
      setLoadingId(null);
    });
  }

  if (requests.length === 0) {
    return <p className="text-slate-500 p-4 text-center">No hay servicios registrados en la plataforma.</p>;
  }

  const statusStyles = {
    open: 'bg-blue-100  border-blue-200',
    accepted: 'bg-purple-100 border-purple-200',
    in_progress: 'bg-amber-50  border-amber-100',
    awaiting_confirmation: 'bg-yellow-50  border-yellow-200',
    completed: 'bg-emerald-50  border-emerald-200',
    cancelled: 'bg-slate-200  border-slate-300',
  };

  return (
    <div className="grid gap-5">
      {requests.map((req) => {
        const service = req.service?.name || req.service_id || 'Servicio';
        const district = req.district?.name || req.district_id || 'Distrito';
        const isProviderAssigned = req.status === 'accepted' || req.status === 'in_progress';
        const { baseCompensation, extraCompensation, totalCompensation } = calculateCompensation(req);

        // Bloquear todos si hay alguna transición en curso o si se acaba de marcar alguno
        const isAnyLoading = isPending || loadingId !== null;

        return (
          <Card key={req.id} className={'border-2 ' + statusStyles[req.status] || 'bg-gray-50'}>
            <CardContent className="p-4 md:p-5 flex flex-col gap-2">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                {/* 1. Datos Operativos */}
                <div className="flex-1 w-full space-y-3">
                  <div className="flex justify-between md:justify-start items-start gap-3">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-bold text-lg leading-tight text-slate-800">{req.title}</h3>
                      <span className="text-xs text-slate-400 font-mono">ID: {req.id}</span>
                    </div>
                    <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-md uppercase tracking-wider shrink-0
                    ${req.status === 'completed' ? 'bg-green-200 text-green-800' : ''}
                    ${req.status === 'cancelled' ? 'bg-slate-300 text-slate-800' : ''}
                    ${req.status === 'accepted' ? 'bg-purple-200 text-purple-800' : ''}
                    ${req.status === 'in_progress' ? 'bg-amber-200 text-amber-700' : ''}
                    ${req.status === 'open' ? 'bg-blue-200 text-blue-700' : ''}
                  `}>
                      {req.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-600 bg-white/60 p-3 rounded-md border border-slate-200/60">
                    <p className="flex items-center gap-1">📍 <span className="font-medium">{district}</span></p>
                    <p className="flex items-center gap-1">🏢 <span className="font-medium">{service}</span></p>
                    <p className="sm:col-span-2 text-slate-700">
                      <span className="mr-1">👤</span>Creado: <span className="font-medium capitalize">{req.requester?.full_name || 'Desconocido'}</span> {req.requester?.phone ? <span className="font-medium whitespace-nowrap">({req.requester.phone})</span> : ''}
                    </p>
                    {['accepted', 'in_progress', 'completed', 'cancelled'].includes(req.status) && req.provider_id && (
                      <p className="sm:col-span-2 text-slate-700">
                        <span className="mr-1">🧑‍🔧</span>Aceptado: <span className="font-medium capitalize">{req.provider?.full_name || 'Cargando...'}</span> {req.provider?.phone ? <span className="font-medium whitespace-nowrap">({req.provider.phone})</span> : ''}
                      </p>
                    )}
                    <p className="flex items-center gap-1">💰 Base: <strong className="text-slate-900">S/ {baseCompensation.toFixed(2)}</strong></p>
                    <p className="flex items-center gap-1 text-red-600">⏱️ Extra: <strong>+ S/ {extraCompensation.toFixed(2)}</strong></p>
                    <p className="flex items-center gap-1 font-bold text-slate-900 sm:col-span-2 bg-slate-100 px-2 py-1 rounded w-fit">
                      Total: S/ {totalCompensation.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-xs text-slate-500 font-medium bg-slate-50/50 p-2 rounded border border-slate-100 flex-wrap">
                    <p>📅 Creado: {new Date(req.created_at).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                    {req.in_progress_at && (
                      <p>🚀 Inicio: {formatLimaDate(req.in_progress_at)}</p>
                    )}
                    {req.status === 'completed' && req.completed_at && (
                      <p>🏁 Fin: {formatLimaDate(req.completed_at)}</p>
                    )}
                    {req.in_progress_at && (
                      <p>⏳ Tiempo: {formatServiceDuration(req.in_progress_at, req.completed_at)}</p>
                    )}
                  </div>
                </div>

                {/* 2. Herramienta de Resolución de Disputas */}
                <form action={(formData) => handleOverride(req.id, formData)} className="w-full md:w-[240px] bg-white p-3.5 rounded-lg border shadow-sm shrink-0">
                  <fieldset disabled={isAnyLoading} className="flex flex-col gap-2">
                    <label className="text-[11px] font-bold text-slate-500 text-center uppercase tracking-wider mb-1">
                      Cambio de Estado
                    </label>
                    <div className="flex flex-row gap-2">
                      <Select name="new_status">
                        <SelectTrigger className="h-9 flex-1">
                          <SelectValue placeholder="Elegir Estado" />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS.map((c) => (
                            <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button type="submit" size="sm" className="shrink-0 h-9 px-3" isLoading={isAnyLoading}>
                        {!isAnyLoading && 'Aplicar'}
                      </Button>
                    </div>
                  </fieldset>
                </form>
              </div>
              {/* 3. Soporte de Emergencia - Editar Vestimenta*/}
              {isProviderAssigned && (
                <form action={(formData) => handleEditDescription(req.id, formData)} className="w-full mt-2 p-3.5 rounded-lg bg-amber-50/80 border border-amber-200 shadow-sm">
                  <fieldset disabled={isAnyLoading} className="flex flex-col gap-2">
                    <label className="text-[11px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                      Editar Vestimenta
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Input
                        name="visual_description"
                        defaultValue={req.provider_visual_description || ''}
                        placeholder="Escribe la nueva vestimenta reportada..."
                        className="bg-white h-10 text-sm focus-visible:ring-amber-300"
                        required
                      />
                      <Button type="submit" size="sm" className="shrink-0 h-10 bg-amber-600 hover:bg-amber-700 text-white font-medium px-6" isLoading={isAnyLoading}>
                        {/* {isThisItemLoading ? 'Actualizando...' : 'Actualizar'} */}
                        {!isAnyLoading && 'Actualizar'}
                      </Button>
                    </div>
                  </fieldset>
                </form>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}