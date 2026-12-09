'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DistrictSchema } from '@/lib/validators/catalogs';
import { createDistrict, updateDistrict, toggleDistrictStatus } from '@/app/actions/catalogs';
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

type District = Database['public']['Tables']['districts']['Row'];
type DistrictFormValues = z.infer<typeof DistrictSchema>;

export function DistrictsTab({ data }: { data: District[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm({
    resolver: zodResolver(DistrictSchema),
    defaultValues: {
      name: '',
      slug: '',
      is_active: true,
    },
  });

  const openNew = () => {
    setEditingId(null);
    form.reset({ name: '', slug: '', is_active: true });
    setIsOpen(true);
  };

  const openEdit = (district: District) => {
    setEditingId(district.id);
    form.reset({
      name: district.name,
      slug: district.slug,
      is_active: district.is_active,
    });
    setIsOpen(true);
  };

  const onSubmit = (values: DistrictFormValues) => {
    startTransition(async () => {
      let result;
      if (editingId) {
        result = await updateDistrict(editingId, values);
      } else {
        result = await createDistrict(values);
      }

      if (result.error) {
        toast.error(typeof result.error === 'string' ? result.error : 'Ocurrió un error al guardar');
      } else {
        toast.success(editingId ? 'Distrito actualizado' : 'Distrito creado');
        setIsOpen(false);
      }
    });
  };

  const handleToggle = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      const result = await toggleDistrictStatus(id, currentStatus);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(currentStatus ? 'Distrito desactivado' : 'Distrito activado');
      }
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200">
      <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50 rounded-t-lg">
        <h2 className="text-lg font-semibold text-slate-800">Distritos Disponibles</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNew} className="gap-2">
              <Plus className="h-4 w-4" /> Nuevo Distrito
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Editar Distrito' : 'Crear Distrito'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre</Label>
                <Input
                  id="name"
                  placeholder="Ej. San Isidro"
                  {...form.register('name')}
                  disabled={isPending}
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug (Codigo Interno)</Label>
                <Input
                  id="slug"
                  placeholder="Ej. san_isidro"
                  {...form.register('slug')}
                  disabled={isPending}
                />
                <p className="text-xs text-slate-500">Sin espacios, en minúsculas.</p>
                {form.formState.errors.slug && (
                  <p className="text-sm text-red-500">{form.formState.errors.slug.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={isPending} isLoading={isPending}>
                Guardar Distrito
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
              <th className="px-6 py-3">Nombre</th>
              <th className="px-6 py-3">Slug</th>
              <th className="px-6 py-3">Estado</th>
              <th className="px-6 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                  No hay distritos registrados.
                </td>
              </tr>
            )}
            {data.map((district) => (
              <tr key={district.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                <td className="px-6 py-4 font-medium text-slate-900">{district.name}</td>
                <td className="px-6 py-4 text-slate-500">{district.slug}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      district.is_active
                        ? 'bg-green-100 text-green-700 border border-green-200'
                        : 'bg-red-100 text-red-700 border border-red-200'
                    }`}
                  >
                    {district.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggle(district.id, district.is_active)}
                      disabled={isPending}
                      className={district.is_active ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}
                    >
                      {district.is_active ? 'Desactivar' : 'Activar'}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => openEdit(district)} disabled={isPending}>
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
            No hay distritos registrados.
          </div>
        )}
        {data.map((district) => (
          <div key={district.id} className="bg-white border border-slate-200 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 space-y-3 flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Nombre</p>
                  <p className="font-medium text-slate-900">{district.name}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    district.is_active
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'bg-red-100 text-red-700 border border-red-200'
                  }`}
                >
                  {district.is_active ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Slug</p>
                <p className="text-slate-600 text-sm">{district.slug}</p>
              </div>
            </div>
            
            <div className="border-t border-slate-100 p-3 bg-slate-50 flex flex-row items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleToggle(district.id, district.is_active)}
                disabled={isPending}
                className={`bg-white ${district.is_active ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}`}
              >
                {district.is_active ? 'Desactivar' : 'Activar'}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => openEdit(district)} disabled={isPending} className="bg-white">
                <Edit2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
