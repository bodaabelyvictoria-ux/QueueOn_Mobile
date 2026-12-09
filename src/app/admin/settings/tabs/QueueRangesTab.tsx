'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { QueueRangeSchema } from '@/lib/validators/catalogs';
import { createQueueRange, updateQueueRange, toggleQueueRangeStatus } from '@/app/actions/catalogs';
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
import { toast } from 'sonner';
import { Edit2, Plus } from 'lucide-react';
import type { Database } from '@/lib/database.types';

type QueueRange = Database['public']['Tables']['queue_ranges']['Row'];
type QueueRangeFormValues = z.infer<typeof QueueRangeSchema>;

export function QueueRangesTab({ data }: { data: QueueRange[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm({
    resolver: zodResolver(QueueRangeSchema),
    defaultValues: {
      range_label: '',
      slug: '',
      min_people: 0,
      max_people: undefined,
      is_active: true,
    },
  });

  const openNew = () => {
    setEditingId(null);
    form.reset({
      range_label: '',
      slug: '',
      min_people: 0,
      max_people: undefined,
      is_active: true,
    });
    setIsOpen(true);
  };

  const openEdit = (range: QueueRange) => {
    setEditingId(range.id);
    form.reset({
      range_label: range.range_label,
      slug: range.slug,
      min_people: range.min_people,
      max_people: range.max_people,
      is_active: range.is_active,
    });
    setIsOpen(true);
  };

  const onSubmit = (values: QueueRangeFormValues) => {
    startTransition(async () => {
      let result;
      // Convert empty strings back to null/undefined for numbers if needed by DB, but zod coerces them.
      if (editingId) {
        result = await updateQueueRange(editingId, values);
      } else {
        result = await createQueueRange(values);
      }

      if (result.error) {
        toast.error(typeof result.error === 'string' ? result.error : 'Ocurrió un error al guardar');
      } else {
        toast.success(editingId ? 'Rango actualizado' : 'Rango creado');
        setIsOpen(false);
      }
    });
  };

  const handleToggle = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      const result = await toggleQueueRangeStatus(id, currentStatus);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(currentStatus ? 'Rango desactivado' : 'Rango activado');
      }
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200">
      <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50 rounded-t-lg">
        <h2 className="text-lg font-semibold text-slate-800">Rangos de Cola Disponibles</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNew} className="gap-2">
              <Plus className="h-4 w-4" /> Nuevo Rango
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Editar Rango' : 'Crear Rango'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="range_label">Etiqueta Visual</Label>
                <Input
                  id="range_label"
                  placeholder="Ej. De 0 a 10 personas"
                  {...form.register('range_label')}
                  disabled={isPending}
                />
                {form.formState.errors.range_label && (
                  <p className="text-sm text-red-500">{form.formState.errors.range_label.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug (Identificador interno)</Label>
                <Input
                  id="slug"
                  placeholder="Ej. 0-10"
                  {...form.register('slug')}
                  disabled={isPending}
                />
                <p className="text-xs text-slate-500">Usado por el código interno, sin espacios.</p>
                {form.formState.errors.slug && (
                  <p className="text-sm text-red-500">{form.formState.errors.slug.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="min_people">Mínimo de personas</Label>
                  <Input
                    id="min_people"
                    type="number"
                    min={0}
                    {...form.register('min_people')}
                    disabled={isPending}
                  />
                  {form.formState.errors.min_people && (
                    <p className="text-sm text-red-500">{form.formState.errors.min_people.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max_people">Máximo (Opcional)</Label>
                  <Input
                    id="max_people"
                    type="number"
                    min={0}
                    {...form.register('max_people')}
                    disabled={isPending}
                    placeholder="Ej. 10 o vacío si es 50+"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={isPending} isLoading={isPending}>
                Guardar Rango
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
              <th className="px-6 py-3">Etiqueta</th>
              <th className="px-6 py-3">Slug</th>
              <th className="px-6 py-3">Rango Numérico</th>
              <th className="px-6 py-3">Estado</th>
              <th className="px-6 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  No hay rangos registrados.
                </td>
              </tr>
            )}
            {data.map((range) => (
              <tr key={range.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                <td className="px-6 py-4 font-medium text-slate-900">{range.range_label}</td>
                <td className="px-6 py-4 text-slate-500">{range.slug}</td>
                <td className="px-6 py-4 text-slate-500">
                  {range.min_people} - {range.max_people !== null ? range.max_people : '∞'}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      range.is_active
                        ? 'bg-green-100 text-green-700 border border-green-200'
                        : 'bg-red-100 text-red-700 border border-red-200'
                    }`}
                  >
                    {range.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggle(range.id, range.is_active)}
                      disabled={isPending}
                      className={range.is_active ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}
                    >
                      {range.is_active ? 'Desactivar' : 'Activar'}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => openEdit(range)} disabled={isPending}>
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
            No hay rangos registrados.
          </div>
        )}
        {data.map((range) => (
          <div key={range.id} className="bg-white border border-slate-200 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 space-y-3 flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Etiqueta</p>
                  <p className="font-medium text-slate-900">{range.range_label}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    range.is_active
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'bg-red-100 text-red-700 border border-red-200'
                  }`}
                >
                  {range.is_active ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Slug</p>
                  <p className="text-slate-600 text-sm">{range.slug}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Rango</p>
                  <p className="text-slate-600 text-sm">{range.min_people} - {range.max_people !== null ? range.max_people : '∞'}</p>
                </div>
              </div>
            </div>
            
            <div className="border-t border-slate-100 p-3 bg-slate-50 flex flex-row items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleToggle(range.id, range.is_active)}
                disabled={isPending}
                className={`bg-white ${range.is_active ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}`}
              >
                {range.is_active ? 'Desactivar' : 'Activar'}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => openEdit(range)} disabled={isPending} className="bg-white">
                <Edit2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
