'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { STATUS } from '@/lib/types';
import { useState, useTransition } from 'react';

interface AdminRequestFiltersProps {
  services: { id: string; name: string; slug: string }[];
}

export function AdminRequestFilters({ services }: AdminRequestFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [loadingAction, setLoadingAction] = useState<'filter' | 'clear' | null>(null);

  // Estados locales para los filtros
  const [title, setTitle] = useState(searchParams.get('title') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');
  const [service, setService] = useState(searchParams.get('service') || 'all');

  const [createdFrom, setCreatedFrom] = useState(searchParams.get('createdFrom') || '');
  const [createdTo, setCreatedTo] = useState(searchParams.get('createdTo') || '');

  const [scheduledFrom, setScheduledFrom] = useState(searchParams.get('scheduledFrom') || '');
  const [scheduledTo, setScheduledTo] = useState(searchParams.get('scheduledTo') || '');

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAction('filter');
    startTransition(() => {
      const params = new URLSearchParams();

      const currentLimit = searchParams.get('limit') || '10';
      params.set('limit', currentLimit);
      params.set('page', '1');

      if (title) params.set('title', title);
      if (status !== 'all') params.set('status', status);
      if (service !== 'all') params.set('service', service);
      if (createdFrom) params.set('createdFrom', createdFrom);
      if (createdTo) params.set('createdTo', createdTo);
      if (scheduledFrom) params.set('scheduledFrom', scheduledFrom);
      if (scheduledTo) params.set('scheduledTo', scheduledTo);

      router.push(`/admin/requests?${params.toString()}`);
    });
  };

  const handleClear = () => {
    setLoadingAction('clear');
    startTransition(() => {
      setTitle('');
      setStatus('all');
      setService('all');
      setCreatedFrom('');
      setCreatedTo('');
      setScheduledFrom('');
      setScheduledTo('');
      router.push('/admin/requests');
    });
  };

  return (
    <Card className="bg-slate-50 border-slate-200">
      <CardContent className="p-4">
        <form onSubmit={handleFilter} className="flex flex-col gap-4">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Título */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-600">Título</Label>
              <Input
                placeholder="Buscar por título..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-4 md:contents">
              {/* Estado */}
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-600">Estado</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="bg-white w-full"><SelectValue placeholder="Todos" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {STATUS.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Servicio */}
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-600">Servicio</Label>
                <Select value={service} onValueChange={setService}>
                  <SelectTrigger className="bg-white w-full"><SelectValue placeholder="Todos" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {services.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
            {/* Fechas de Creación */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Fecha de Creación</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <p className="text-xs text-slate-500 font-medium">Desde</p>
                  <Input type="date" value={createdFrom} onChange={(e) => setCreatedFrom(e.target.value)} className="bg-white w-full" title="Desde" />
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-xs text-slate-500 font-medium">Hasta</p>
                  <Input type="date" value={createdTo} onChange={(e) => setCreatedTo(e.target.value)} className="bg-white w-full" title="Hasta" />
                </div>
              </div>
            </div>

            {/* Fechas de Inicio del Servicio */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Inicio del Servicio</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <p className="text-xs text-slate-500 font-medium">Desde</p>
                  <Input type="date" value={scheduledFrom} onChange={(e) => setScheduledFrom(e.target.value)} className="bg-white w-full" title="Desde" />
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-xs text-slate-500 font-medium">Hasta</p>
                  <Input type="date" value={scheduledTo} onChange={(e) => setScheduledTo(e.target.value)} className="bg-white w-full" title="Hasta" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2 mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              disabled={isPending}
              className="flex-1"
              isLoading={isPending && loadingAction === 'clear'}
            >
              {isPending && loadingAction === 'clear' ? "" : "Limpiar Filtros"}
            </Button>
            <Button
              type="submit"
              variant="default"
              className="flex-1"
              disabled={isPending}
              isLoading={isPending && loadingAction === 'filter'}
            >
              {isPending && loadingAction === 'filter' ? "" : "Aplicar Filtros"}
            </Button>
          </div>

        </form>
      </CardContent>
    </Card>
  );
}