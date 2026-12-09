'use client';

import { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  cancelRequest,
  acceptRequest,
  startJob,
  confirmCompletion,
  updateQueueRange,
} from '@/app/actions/requests';
import type { RequestStatus } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { compressImage } from '@/lib/utils/image';
import { CameraCapture } from '@/components/CameraCapture';

interface QueueRangeData {
  id: string;
  slug: string;
  range_label: string;
}

interface RequestActionsProps {
  requestId: string;
  status: RequestStatus;
  isRequester: boolean;
  isProvider: boolean;
  userRole: string;
  scheduledStart: string;
  queueRangeId: string | null;
  queueRanges: QueueRangeData[];
}

export function RequestActions({ requestId, status, isRequester, isProvider, userRole, scheduledStart, queueRangeId, queueRanges }: RequestActionsProps) {
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const router = useRouter();

  // Estados para el reloj de 15 minutos
  const [isTimeValid, setIsTimeValid] = useState(false);
  const [timeMessage, setTimeMessage] = useState('');

  const [currentStatus, setCurrentStatus] = useState<RequestStatus>(status);
  const [currentRange, setCurrentRange] = useState(queueRangeId || '');
  const [savedRange, setSavedRange] = useState(queueRangeId || '');

  // Evaluamos contra el "savedRange" para saber si el botón "Actualizar" debe habilitarse
  const isRangeChanged = currentRange !== savedRange;

  // Sincronizar el estado si el servidor envía nuevos datos (ej. al presionar F5)
  useEffect(() => {
    setCurrentStatus(status);
    setCurrentRange(queueRangeId || '');
    setSavedRange(queueRangeId || '');
  }, [status, queueRangeId]);

  // Reloj que verifica si estamos en la ventana de +/- 15 minutos
  useEffect(() => {
    if (currentStatus !== 'accepted') return; // Ahora usamos currentStatus

    const checkTime = () => {
      const scheduledTimeObj = new Date(scheduledStart);
      const scheduledTimeMs = scheduledTimeObj.getTime();
      const now = new Date().getTime();
      const diffMinutes = (now - scheduledTimeMs) / (1000 * 60);

      const windowStart = new Date(scheduledTimeMs - 15 * 60000);
      const windowEnd = new Date(scheduledTimeMs + 15 * 60000);

      const dateStr = scheduledTimeObj.toLocaleDateString('es-PE', {
        day: '2-digit', month: '2-digit', year: 'numeric'
      });

      const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: true };
      const startTimeStr = windowStart.toLocaleTimeString('en-US', timeOptions).toLowerCase();
      const endTimeStr = windowEnd.toLocaleTimeString('en-US', timeOptions).toLowerCase();

      const windowMessage = `El servicio puede ser iniciado el ${dateStr} entre las ${startTimeStr} y ${endTimeStr}`;

      if (diffMinutes < -15) {
        setIsTimeValid(false);
        setTimeMessage(`${windowMessage}.`);
      } else if (diffMinutes > 15) {
        setIsTimeValid(false);
        setTimeMessage(`Se agotó el tiempo. ${windowMessage}.`);
      } else {
        setIsTimeValid(true);
        setTimeMessage(`Puedes proceder. ${windowMessage}.`);
      }
    };

    checkTime();
    const interval = setInterval(checkTime, 10000);
    return () => clearInterval(interval);
  }, [scheduledStart, currentStatus]);

  // Envolver acción genérica (Cancelar / Aceptar)
  function handle(action: (id: string) => Promise<{ error?: string; success?: boolean }>, actionName: string) {
    setError('');
    setLoadingAction(actionName);
    startTransition(async () => {
      const result = await action(requestId);
      if (result?.error) setError(result.error);
      else router.refresh();
      setLoadingAction(null);
    });
  }

  // Controlador del formulario "Iniciar Trabajo"
  function onSubmitStartJob(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    const form = e.currentTarget;
    const formData = new FormData(form);
    const fileRaw = formData.get('evidence_file') as File;
    const visualDescription = formData.get('visual_description') as string;
    const queueRangeStart = formData.get('queue_range_id') as string;

    if (!visualDescription || visualDescription.length < 10) {
      setError('La descripción visual debe tener al menos 10 caracteres.');
      return;
    }
    if (!queueRangeStart) {
      setError('Debes indicar tu posición inicial en la cola.');
      return;
    }
    if (!fileRaw || fileRaw.size === 0) {
      setError('Debes tomar una foto de evidencia en el lugar.');
      return;
    }

    setLoadingAction('start');
    startTransition(async () => {
      try {
        const supabase = createClient();
        const compressedFile = await compressImage(fileRaw);
        const fileExt = fileRaw.name ? fileRaw.name.split('.').pop() : 'jpg';
        const filePath = `${requestId}/start_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('service_evidences')
          .upload(filePath, compressedFile);

        if (uploadError) throw new Error('Error al subir la evidencia: ' + uploadError.message);

        formData.delete('evidence_file');
        formData.append('evidence_path', filePath);

        const result = await startJob(requestId, formData);
        if (result?.error) setError(result.error);
        else {
          setCurrentStatus('in_progress'); // Adelanta la interfaz sin esperar al servidor
          setCurrentRange(queueRangeStart); // Evita que se quede en blanco
          setSavedRange(queueRangeStart); // Define esto como la base guardada

          router.refresh();
        }

      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Ocurrió un error inesperado al iniciar.');
      } finally {
        setLoadingAction(null);
      }
    });
  }

  function onSubmitCompleteJob(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    const form = e.currentTarget;
    const formData = new FormData(form);
    const fileRaw = formData.get('evidence_final_file') as File;

    setLoadingAction('complete');
    startTransition(async () => {
      try {
        let filePath = null;
        if (!fileRaw || fileRaw.size === 0) {
          setError('Debes tomar una foto de evidencia final en el lugar.');
          return;
        }
        if (fileRaw && fileRaw.size > 0) {
          const supabase = createClient();
          const compressedFile = await compressImage(fileRaw);
          const fileExt = fileRaw.name ? fileRaw.name.split('.').pop() : 'jpg';
          filePath = `${requestId}/end_${Date.now()}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from('service_evidences')
            .upload(filePath, compressedFile);

          if (uploadError) throw new Error('Error al subir evidencia final: ' + uploadError.message);
        }

        const serverFormData = new FormData();
        if (filePath) serverFormData.append('evidence_path', filePath);

        const result = await confirmCompletion(requestId, serverFormData);

        if (result?.error) setError(result.error);
        router.push('/my-jobs');

      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Error al finalizar el servicio.');
      } finally {
        setLoadingAction(null);
      }
    });
  }

  function handleRangeUpdate(formData: FormData) {
    setError('');
    setLoadingAction('range');
    startTransition(async () => {
      const result = await updateQueueRange(requestId, formData);
      if (result?.error) setError(result.error);
      else {
        // Actualizamos la base local tras guardar con éxito
        setSavedRange(currentRange);
        router.refresh();
      }
      setLoadingAction(null);
    });
  }

  return (
    <div className="flex flex-col gap-3 pt-2 w-full">
      {/* Botón: Cancelar Solicitud */}
      {isRequester && ['open', 'accepted'].includes(currentStatus) && (
        <Button variant="destructive" onClick={() => handle(cancelRequest, 'cancel')} isLoading={isPending}>
          {loadingAction === 'cancel' ? '' : 'Cancelar Solicitud'}
        </Button>
      )}

      {/* 1. ESTADO ABIERTO */}
      {!isRequester && userRole === 'provider' && currentStatus === 'open' && (
        <Button onClick={() => handle(acceptRequest, 'accept')} disabled={isPending} isLoading={isPending}>
          {loadingAction === 'accept' ? '' : 'Aceptar Trabajo'}
        </Button>
      )}

      {/* 2. ESTADO ACEPTADO */}
      {isProvider && currentStatus === 'accepted' && (
        <form onSubmit={onSubmitStartJob} className="w-full space-y-4 p-4 border border-blue-100 rounded-md bg-slate-50 mt-2">
          <fieldset disabled={isPending || !isTimeValid} className="space-y-4">
            <div className="text-center space-y-1">
              <p className={`text-xs font-semibold ${isTimeValid ? 'text-green-600' : 'text-red-600'}`}>
                {timeMessage}
              </p>
            </div>

            <div>
              <label htmlFor="visual_description" className="font-semibold text-sm text-slate-800">
                Vestimenta Actual
              </label>
              <p className="text-xs text-slate-500 mb-2">Para que te reconozcan. Sin números ni símbolos.</p>
              <Input
                id="visual_description"
                name="visual_description"
                required minLength={10} maxLength={150}
                pattern="^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s,]+$"
                placeholder="Ej: Casaca roja y jean azul"
                className="bg-white"
              />
            </div>

            <div>
              <label htmlFor="queue_range_id" className="font-semibold text-sm text-slate-800">
                Posición Inicial en Cola
              </label>
              <p className="text-xs text-slate-500 mb-2">Calcula a cuántas personas tienes adelante.</p>
              <Select name="queue_range_id" required >
                <SelectTrigger className="bg-white w-full">
                  <SelectValue placeholder="Selecciona tu rango..." />
                </SelectTrigger>
                <SelectContent>
                  {queueRanges.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.range_label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label htmlFor="evidence_file" className="font-semibold text-sm text-slate-800">
                Evidencia en el lugar
              </label>
              <CameraCapture id="evidence_file" name="evidence_file" facingMode="environment" />
            </div>

            <Button type="submit" className="w-full" isLoading={isPending}>
              {loadingAction === 'start' ? '' : 'Iniciar Trabajo'}
            </Button>
          </fieldset>
        </form>
      )}

      {/* 3. ESTADO EN PROGRESO */}
      {isProvider && currentStatus === 'in_progress' && (
        <>
          <form action={handleRangeUpdate} className="w-full space-y-3 p-4 border border-slate-200 rounded-md bg-white shadow-sm">
            <fieldset disabled={isPending} className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="queue_range_id" className="font-semibold text-sm text-slate-800">📍 | Posición</label>
                {!isRangeChanged && (
                  <p className="text-xs text-amber-600 font-medium leading-tight mt-1">
                    Por favor actualice su posición actual según el rango en el que se encuentra.
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="w-full sm:flex-1 min-w-0">
                  <Select
                    name="queue_range_id"
                    value={currentRange}
                    onValueChange={setCurrentRange}
                    required
                  >
                    <SelectTrigger className="w-full truncate"><SelectValue placeholder="Rango actual..." /></SelectTrigger>
                    <SelectContent>
                      {queueRanges.map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {r.range_label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" variant="secondary" className="w-full sm:w-auto shrink-0 shadow-sm border border-slate-200 text-white" disabled={!isRangeChanged} isLoading={isPending}>
                  {loadingAction === 'range' || isPending ? '' : 'Actualizar'}
                </Button>
              </div>
            </fieldset>
          </form>

          {/* Formulario para finalizar con foto */}
          <form onSubmit={onSubmitCompleteJob} className="p-4 border border-green-200 bg-green-50 rounded-md mt-2 space-y-3 text-center shadow-sm">
            <fieldset disabled={isPending || !currentRange} className="space-y-3">
              <p className="text-xs text-green-800 font-medium mb-1">
                Presione aquí cuando el cliente le intercambie el sitio y pague el servicio.
              </p>

              <div className="text-left bg-white p-2 rounded border border-green-100">
                <label htmlFor="evidence_final_file" className="text-xs font-semibold text-slate-700 block mb-1">
                  📸 Subir foto de cierre
                </label>
                <CameraCapture id="evidence_final_file" name="evidence_final_file" facingMode="environment" />
              </div>

              <Button type="submit" className="w-full" isLoading={isPending && loadingAction === 'complete'}>
                {loadingAction === 'complete' ? '' : 'Completado'}
              </Button>
            </fieldset>
          </form>
        </>
      )}

      {error && <div className="p-3 border border-red-200 bg-red-50 text-red-600 text-sm rounded-md">{error}</div>}
    </div>
  );
}