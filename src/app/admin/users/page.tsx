import { createClient } from '@/lib/supabase/server';
import { ProviderTable } from './ProviderTable';
import { ProviderFilters } from './ProviderFilters';
import { AdminPagination } from '../requests/AdminPagination';
import { getDistricts } from '@/app/actions/catalogs';

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const supabase = await createClient();
  const params = await searchParams;

  const districts = await getDistricts();

  // Cálculos para la Paginación
  const page = parseInt(params.page || '1', 10);
  const limit = parseInt(params.limit || '10', 10);
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  // 1. Iniciamos la consulta base pidiendo conteo exacto
  let query = supabase
    .from('profiles')
    .select('*, district:districts(name)', { count: 'exact' })
    .eq('role', 'provider');

  // Filtros individuales para la búsqueda de proveedores
  if (params.fullName) {
    query = query.ilike('full_name', `%${params.fullName}%`);
  }
  if (params.phone) {
    query = query.ilike('phone', `%${params.phone}%`);
  }
  if (params.dni) {
    query = query.ilike('dni', `%${params.dni}%`);
  }
  if (params.district && params.district !== 'all') {
    query = query.eq('district_id', params.district);
  }

  // Filtro de estado
  if (params.status && params.status !== 'all') {
    query = query.eq('verification_status', params.status);
  }

  // Filtro de foto subida
  if (params.hasPhoto === 'true') {
    query = query.not('selfie_url', 'is', null);
  }

  // Filtros de rango de fecha de registro
  if (params.createdFrom) {
    query = query.gte('created_at', `${params.createdFrom}T00:00:00.000-05:00`);
  }
  if (params.createdTo) {
    query = query.lte('created_at', `${params.createdTo}T23:59:59.999-05:00`);
  }

  // Ordenamos y aplicamos el rango (limit/offset)
  query = query
    .order('verification_status', { ascending: false })
    .range(from, to);

  const { data: providers, error, count } = await query;

  if (error) {
    return <p className="text-red-500">Error al cargar los proveedores.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Validación de Proveedores</h1>
        <p className="text-slate-500">Revisa los documentos y aprueba a los coleros para que puedan operar.</p>
      </div>

      <ProviderFilters districts={districts} />
      <ProviderTable providers={providers || []} />
      <AdminPagination total={count || 0} page={page} limit={limit} baseUrl="/admin/users" />
    </div>
  );
}