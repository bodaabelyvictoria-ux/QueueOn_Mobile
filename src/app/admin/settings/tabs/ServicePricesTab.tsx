'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ServicePriceSchema } from '@/lib/validators/catalogs';
import { createServicePrice, updateServicePrice, toggleServicePriceStatus } from '@/app/actions/catalogs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Edit2, Plus } from 'lucide-react';
import type { Database } from '@/lib/database.types';

type District = Database['public']['Tables']['districts']['Row'];
type Service = Database['public']['Tables']['services']['Row'];
type ServicePrice = Database['public']['Tables']['service_prices']['Row'] & {
  service?: { name: string; slug: string } | null;
  district?: { name: string; slug: string } | null;
};

type ServicePriceFormValues = z.infer<typeof ServicePriceSchema>;

interface ServicePricesTabProps {
  data: ServicePrice[];
  districts: District[];
  services: Service[];
}

export function ServicePricesTab({ data, districts, services }: ServicePricesTabProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm({
    resolver: zodResolver(ServicePriceSchema),
    defaultValues: {
      service_id: '',
      district_id: '',
      base_price: 0,
      extra_block_price: 0,
      is_active: true,
    },
  });

  const openNew = () => {
    setEditingId(null);
    form.reset({
      service_id: '',
      district_id: '',
      base_price: 0,
      extra_block_price: 0,
      is_active: true,
    });
    setIsOpen(true);
  };

  const openEdit = (priceRow: ServicePrice) => {
    setEditingId(priceRow.id);
    form.reset({
      service_id: priceRow.service_id,
      district_id: priceRow.district_id,
      base_price: priceRow.base_price,
      extra_block_price: priceRow.extra_block_price,
      is_active: priceRow.is_active,
    });
    setIsOpen(true);
  };

  const onSubmit = (values: ServicePriceFormValues) => {
    startTransition(async () => {
      let result;
      if (editingId) {
        result = await updateServicePrice(editingId, values);
      } else {
        result = await createServicePrice(values);
      }

      if (result.error) {
        toast.error(typeof result.error === 'string' ? result.error : 'Ocurrió un error al guardar');
      } else {
        toast.success(editingId ? 'Matriz de precio actualizada' : 'Matriz de precio creada');
        setIsOpen(false);
      }
    });
  };

  const handleToggle = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      const result = await toggleServicePriceStatus(id, currentStatus);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(currentStatus ? 'Matriz de precio desactivado' : 'Matriz de precio activado');
      }
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200">
      <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50 rounded-t-lg">
        <h2 className="text-lg font-semibold text-slate-800">Matriz de Precios</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNew} className="gap-2">
              <Plus className="h-4 w-4" /> Nuevo Precio
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Editar Precio' : 'Registrar Nuevo Precio'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="service_id">Servicio</Label>
                  <Select
                    onValueChange={(val) => form.setValue('service_id', val)}
                    defaultValue={form.getValues('service_id')}
                    disabled={!!editingId || isPending}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione servicio" />
                    </SelectTrigger>
                    <SelectContent>
                      {services.map(s => (
                        <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.service_id && (
                    <p className="text-sm text-red-500">{form.formState.errors.service_id.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="district_id">Distrito</Label>
                  <Select
                    onValueChange={(val) => form.setValue('district_id', val)}
                    defaultValue={form.getValues('district_id')}
                    disabled={!!editingId || isPending}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione distrito" />
                    </SelectTrigger>
                    <SelectContent>
                      {districts.map(d => (
                        <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.district_id && (
                    <p className="text-sm text-red-500">{form.formState.errors.district_id.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="base_price">Precio Base (1ra hora)</Label>
                  <Input
                    id="base_price"
                    type="number"
                    step="0.1"
                    min={0}
                    {...form.register('base_price')}
                    disabled={isPending}
                  />
                  {form.formState.errors.base_price && (
                    <p className="text-sm text-red-500">{form.formState.errors.base_price.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="extra_block_price">Precio Extra (por 30m)</Label>
                  <Input
                    id="extra_block_price"
                    type="number"
                    step="0.1"
                    min={0}
                    {...form.register('extra_block_price')}
                    disabled={isPending}
                  />
                  {form.formState.errors.extra_block_price && (
                    <p className="text-sm text-red-500">{form.formState.errors.extra_block_price.message}</p>
                  )}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isPending} isLoading={isPending}>
                Guardar Precio
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Vista Desktop (Tabla) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3">Servicio</th>
              <th className="px-6 py-3">Distrito</th>
              <th className="px-6 py-3 text-right">Precio Base</th>
              <th className="px-6 py-3 text-right">Precio Extra (30m)</th>
              <th className="px-6 py-3">Estado</th>
              <th className="px-6 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                  No hay precios registrados.
                </td>
              </tr>
            )}
            {data.map((row) => (
              <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                <td className="px-6 py-4 font-medium text-slate-900">{row.service?.name || row.service_id}</td>
                <td className="px-6 py-4 font-medium text-slate-900">{row.district?.name || row.district_id}</td>
                <td className="px-6 py-4 text-right text-slate-700">S/ {Number(row.base_price).toFixed(2)}</td>
                <td className="px-6 py-4 text-right text-slate-700">S/ {Number(row.extra_block_price).toFixed(2)}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${row.is_active
                        ? 'bg-green-100 text-green-700 border border-green-200'
                        : 'bg-red-100 text-red-700 border border-red-200'
                      }`}
                  >
                    {row.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggle(row.id, row.is_active)}
                      disabled={isPending}
                      className={row.is_active ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}
                    >
                      {row.is_active ? 'Desactivar' : 'Activar'}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => openEdit(row)} disabled={isPending}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Vista Móvil (Cards) */}
      <div className="block md:hidden p-4 space-y-4 bg-slate-50/30">
        {data.length === 0 && (
          <div className="text-center text-slate-500 py-8">
            No hay precios registrados.
          </div>
        )}
        {data.map((row) => (
          <div key={row.id} className="bg-white border border-slate-200 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 space-y-3 flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Servicio / Distrito</p>
                  <p className="font-medium text-slate-900">{row.service?.name || row.service_id}</p>
                  <p className="text-sm text-slate-600">{row.district?.name || row.district_id}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    row.is_active
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'bg-red-100 text-red-700 border border-red-200'
                  }`}
                >
                  {row.is_active ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-2 p-3 bg-slate-50 rounded-md">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Precio Base</p>
                  <p className="font-medium text-slate-900">S/ {Number(row.base_price).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Extra (30m)</p>
                  <p className="font-medium text-slate-900">S/ {Number(row.extra_block_price).toFixed(2)}</p>
                </div>
              </div>
            </div>
            
            <div className="border-t border-slate-100 p-3 bg-white flex flex-row items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleToggle(row.id, row.is_active)}
                disabled={isPending}
                className={`bg-white ${row.is_active ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}`}
              >
                {row.is_active ? 'Desactivar' : 'Activar'}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => openEdit(row)} disabled={isPending} className="bg-white">
                <Edit2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
