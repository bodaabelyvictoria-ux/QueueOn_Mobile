'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useState, useTransition } from 'react';

interface ProviderFiltersProps {
  districts: { id: string; name: string; slug: string }[];
}

export function ProviderFilters({ districts }: ProviderFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [loadingAction, setLoadingAction] = useState<'filter' | 'clear' | null>(null);

  const [fullName, setFullName] = useState(searchParams.get('fullName') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [dni, setDni] = useState(searchParams.get('dni') || '');
  const [district, setDistrict] = useState(searchParams.get('district') || 'all');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');
  const [createdFrom, setCreatedFrom] = useState(searchParams.get('createdFrom') || '');
  const [createdTo, setCreatedTo] = useState(searchParams.get('createdTo') || '');
  const [hasPhoto, setHasPhoto] = useState(searchParams.get('hasPhoto') === 'true');

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAction('filter');
    startTransition(() => {
      const params = new URLSearchParams();

      if (fullName) params.set('fullName', fullName);
      if (phone) params.set('phone', phone);
      if (dni) params.set('dni', dni);
      if (district !== 'all') params.set('district', district);
      if (status !== 'all') params.set('status', status);
      if (createdFrom) params.set('createdFrom', createdFrom);
      if (createdTo) params.set('createdTo', createdTo);
      if (hasPhoto) params.set('hasPhoto', 'true');

      router.push(`/admin/users?${params.toString()}`);
    });
  };

  const handleClear = () => {
    setLoadingAction('clear');
    startTransition(() => {
      setFullName('');
      setPhone('');
      setDni('');
      setDistrict('all');
      setStatus('all');
      setCreatedFrom('');
      setCreatedTo('');
      setHasPhoto(false);
      router.push('/admin/users');
    });
  };

  return (
    <Card className="bg-slate-50 border-slate-200">
      <CardContent className="p-4">
        <form onSubmit={handleFilter} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Nombre */}
            <div className="space-y-1">
              <Label htmlFor="fullName" className="text-xs font-semibold text-slate-600">Nombre</Label>
              <Input
                id="fullName"
                placeholder="Nombre del colero..."
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="bg-white"
              />
            </div>

            {/* Teléfono */}
            <div className="space-y-1">
              <Label htmlFor="phone" className="text-xs font-semibold text-slate-600">Teléfono</Label>
              <Input
                id="phone"
                placeholder="Número de teléfono..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-white"
              />
            </div>

            {/* DNI */}
            <div className="space-y-1">
              <Label htmlFor="dni" className="text-xs font-semibold text-slate-600">DNI</Label>
              <Input
                id="dni"
                placeholder="Número de DNI..."
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                className="bg-white"
              />
            </div>

            {/* Distrito */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-600">Distrito</Label>
              <Select value={district} onValueChange={setDistrict}>
                <SelectTrigger className="bg-white w-full">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {districts.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Estado */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-600">Estado</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="bg-white w-full">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="validated">Validado</SelectItem>
                  <SelectItem value="blocked">Bloqueado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Registrado Desde */}
            <div className="space-y-1">
              <Label htmlFor="createdFrom" className="text-xs font-semibold text-slate-600">Fecha Registro Desde</Label>
              <Input
                id="createdFrom"
                type="date"
                value={createdFrom}
                onChange={(e) => setCreatedFrom(e.target.value)}
                className="bg-white text-slate-700"
              />
            </div>

            {/* Registrado Hasta */}
            <div className="space-y-1">
              <Label htmlFor="createdTo" className="text-xs font-semibold text-slate-600">Fecha Registro Hasta</Label>
              <Input
                id="createdTo"
                type="date"
                value={createdTo}
                onChange={(e) => setCreatedTo(e.target.value)}
                className="bg-white text-slate-700"
              />
            </div>

            {/* Checkbox de Foto */}
            <div className="flex items-center space-x-2 h-10 sm:h-14 md:col-span-3">
              <input
                type="checkbox"
                id="hasPhoto"
                checked={hasPhoto}
                onChange={(e) => setHasPhoto(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <Label htmlFor="hasPhoto" className="text-sm font-medium text-slate-700 cursor-pointer select-none">
                Solo con foto de perfil (Selfie)
              </Label>
            </div>
          </div>

          <div className="flex gap-2 border-t pt-4">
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
