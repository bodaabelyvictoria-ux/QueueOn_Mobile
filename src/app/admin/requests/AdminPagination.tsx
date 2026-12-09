'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function AdminPagination({
  total,
  page,
  limit,
  baseUrl = '/admin/requests',
}: {
  total: number;
  page: number;
  limit: number;
  baseUrl?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Cálculos matemáticos de paginación
  const totalPages = Math.ceil(total / limit);
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  // Función para inyectar la nueva página o límite en la URL manteniendo los filtros
  const updateUrl = (newPage: number, newLimit: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    params.set('limit', newLimit.toString());
    router.push(`${baseUrl}?${params.toString()}`);
  };

  if (total === 0) return null;

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-md border shadow-sm">
      <div className="text-sm text-slate-600 order-2 md:order-1">
        Mostrando <span className="font-semibold text-slate-900">{start}-{end}</span> de <span className="font-semibold text-slate-900">{total}</span>
      </div>

      <div className="flex items-center justify-between w-full md:w-auto gap-4 order-1 md:order-2">
        <div className="flex items-center gap-2">
          <span className="text-xs md:text-sm text-slate-600">Filas:</span>
          <Select
            value={limit.toString()}
            onValueChange={(val) => updateUrl(1, parseInt(val, 10))} // Regresa a pág 1 al cambiar límite
          >
            <SelectTrigger className="w-[65px] h-8 bg-white text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3"
            disabled={page <= 1}
            onClick={() => updateUrl(page - 1, limit)}
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3"
            disabled={page >= totalPages}
            onClick={() => updateUrl(page + 1, limit)}
          >
            Siguiente
          </Button>
        </div>
      </div>
    </div>
  );
}