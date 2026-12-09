import { createClient } from '@/lib/supabase/server';
import { AdminRequestTable } from './AdminRequestTable';
import { sortRequestsByStatus } from '@/lib/utils/sort';
import { AdminRequestFilters } from './AdminRequestFilters';
import { AdminPagination } from './AdminPagination';
import { getServices } from '@/app/actions/catalogs';

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const supabase = await createClient();
  const params = await searchParams;

  const services = await getServices();

  // Cálculos para la Paginación
  const page = parseInt(params.page || '1', 10);
  const limit = parseInt(params.limit || '10', 10);
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  // Iniciamos la consulta base pidiendo explícitamente que cuente los totales
  let query = supabase
    .from('queue_requests')
    .select('*, requester:profiles!queue_requests_requester_id_fkey(full_name, phone), provider:profiles!queue_requests_provider_id_fkey(full_name, phone), district:districts(name), service:services(name)', { count: 'exact' });

  // Aplicamos filtros dinámicos según lo que venga en la URL
  if (params.title) {
    query = query.ilike('title', `%${params.title}%`); // Búsqueda parcial por título
  }
  if (params.status && params.status !== 'all') {
    query = query.eq('status', params.status);
  }
  if (params.service && params.service !== 'all') {
    query = query.eq('service_id', params.service);
  }

  // Filtros de Rango de Fecha de Creación
  if (params.createdFrom) {
    query = query.gte('created_at', `${params.createdFrom}T00:00:00.000Z`);
  }
  if (params.createdTo) {
    query = query.lte('created_at', `${params.createdTo}T23:59:59.999Z`);
  }

  // Filtros de Rango de Inicio del Servicio (scheduled_start)
  if (params.scheduledFrom) {
    query = query.gte('scheduled_start', `${params.scheduledFrom}T00:00:00.000Z`);
  }
  if (params.scheduledTo) {
    query = query.lte('scheduled_start', `${params.scheduledTo}T23:59:59.999Z`);
  }

  // Aplicamos el rango (limit/offset) y ordenamiento base para que la paginación no salte
  query = query.order('created_at', { ascending: false }).range(from, to);

  // Ejecutamos la consulta final
  const { data: rawRequests, error, count } = await query;

  if (error || !rawRequests) {
    return <p className="text-red-500">Error al cargar las operaciones.</p>;
  }

  // Las ordenamos usando la utilidad
  const sortedRequests = sortRequestsByStatus(rawRequests);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Consola de Operaciones</h1>
        <p className="text-slate-500">Monitorea los servicios, revisa pagos y resuelve disputas forzando estados.</p>
      </div>
      <AdminRequestFilters services={services} />
      <AdminRequestTable requests={sortedRequests} />
      <AdminPagination total={count || 0} page={page} limit={limit} />
    </div>
  );
}