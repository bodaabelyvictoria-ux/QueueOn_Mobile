'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createRequest } from '@/app/actions/requests';
import { ESTIMATED_DURATIONS, PAYMENT_METHODS, EstimatedDuration } from '@/lib/types';
import { calculateCompensation } from '@/lib/utils/compensation';

interface DistrictData {
  id: string;
  name: string;
}

interface ServiceData {
  id: string;
  name: string;
}

interface ServicePriceData {
  base_price: number;
  extra_block_price: number;
  service_id: string;
  district_id: string;
}

interface NewRequestFormProps {
  districts: DistrictData[];
  services: ServiceData[];
  servicePrices: ServicePriceData[];
}

export function NewRequestForm({ districts, services, servicePrices }: NewRequestFormProps) {
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const [selectedService, setSelectedService] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedDuration, setSelectedDuration] = useState<EstimatedDuration | null>(null);

  // Buscar el precio de forma dinámica cruzando la tabla pivote con UUIDs
  const matchedPrice = servicePrices.find(
    (p) => p.service_id === selectedService && p.district_id === selectedDistrict
  );

  const pricing = matchedPrice
    ? { base: Number(matchedPrice.base_price), extra: Number(matchedPrice.extra_block_price) }
    : { base: 0, extra: 0 };

  const { totalCompensation: estimatedTotal } = calculateCompensation({
    offered_compensation: pricing.base,
    additional_rate: pricing.extra,
    status: 'open',
    estimated_duration: selectedDuration,
  });

  function handleSubmit(formData: FormData) {
    setError('');

    if (!matchedPrice) {
      setError('Por favor seleccione un distrito y un servicio válidos.');
      return;
    }

    const scheduledStartStr = formData.get('scheduled_start') as string;
    if (scheduledStartStr) {
      const selectedDate = new Date(scheduledStartStr);
      const now = new Date();
      const tolerance = 2 * 60 * 1000;

      if (selectedDate.getTime() < now.getTime() - tolerance) {
        setError('La hora de inicio seleccionada ya ha pasado. Por favor, elige una hora válida.');
        return;
      }
    }

    startTransition(async () => {
      const result = await createRequest(formData);
      if (result?.error) setError(result.error);
    });
  }

  const currentDateTimeLocal = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  return (
    <div className="max-w-lg mx-auto pb-8">
      <Card>
        <CardHeader>
          <CardTitle>Nueva Solicitud</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-1">
              <Label htmlFor="title">Título</Label>
              <Input id="title" name="title" required autoFocus disabled={isPending} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="district">Distrito</Label>
                <Select name="district_id" required onValueChange={setSelectedDistrict} disabled={isPending}>
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder="Seleccionar distrito" />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((d) => (
                      <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="category">Servicio</Label>
                <Select name="service_id" required onValueChange={setSelectedService} disabled={isPending}>
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder="Seleccionar servicio" />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Descripción</Label>
              <Textarea id="description" name="description" disabled={isPending} />
            </div>

            <div>
              <Label htmlFor="scheduled_start">Fecha y Hora de Inicio</Label>
              <Input
                id="scheduled_start"
                name="scheduled_start"
                type="datetime-local"
                defaultValue={currentDateTimeLocal}
                min={currentDateTimeLocal}
                required
                disabled={isPending}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Indique el día y la hora exacta que requiere que llegue el colero.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="offered_compensation" className="font-bold text-slate-800">
                    Compensación base 1ra hora (S/.)
                  </Label>
                  <Input
                    id="offered_compensation"
                    name="offered_compensation"
                    type="number"
                    value={pricing.base > 0 ? pricing.base : ''}
                    readOnly
                    placeholder="S/. 0.00"
                    className="bg-slate-100 font-bold text-lg mt-1 border-slate-200 text-slate-700 pointer-events-none"
                  />
                </div>
                {pricing.extra > 0 && (
                  <p className="text-[13px] font-semibold text-amber-800 bg-amber-100/50 p-2.5 rounded border border-amber-200">
                    Importante: Se cobrará S/. {pricing.extra.toFixed(2)} cada 30 minutos adicionales después de la 1ra hora.
                  </p>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="estimated_duration" className="font-bold text-slate-800">
                    Duración Estimada
                  </Label>
                  <Select
                    name="estimated_duration"
                    required
                    onValueChange={(value) => setSelectedDuration(value as EstimatedDuration)}
                    disabled={isPending}
                  >
                    <SelectTrigger className='mt-1 w-full'>
                      <SelectValue placeholder="Seleccione..." />
                    </SelectTrigger>
                    <SelectContent>
                      {ESTIMATED_DURATIONS.map((d) => (
                        <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="estimated_total_display" className="font-bold text-slate-800">
                    Estimado del Servicio (S/.)
                  </Label>
                  <Input
                    id="estimated_total_display"
                    type="number"
                    value={estimatedTotal > 0 ? estimatedTotal : ''}
                    readOnly
                    placeholder="S/. 0.00"
                    className="bg-slate-100 font-bold text-lg mt-1 border-slate-200 text-slate-700 pointer-events-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1 pt-2 border-t border-slate-100">
              <Label htmlFor="payment_method">Método de Pago</Label>
              <Select name="payment_method" required disabled={isPending}>
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder="¿Cómo pagarás el servicio?" />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((d) => (
                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {error && <p className="text-sm font-medium text-red-500 bg-red-50 p-2 rounded">{error}</p>}
            <Button type="submit" className="w-full text-md h-12 mt-2" disabled={isPending} isLoading={isPending}>
              {isPending ? '' : 'Crear Solicitud'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
