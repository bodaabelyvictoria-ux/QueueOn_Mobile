import { createClient } from '@/lib/supabase/server';
import { RequesterTable } from './RequesterTable';


export default async function AdminRequestersPage() {
  const supabase = await createClient();

  const { data: requesters } = await supabase
    .from('profiles')
    .select('*, district:districts(name)')
    .eq('role', 'requester')
    .order('verification_status', { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Gestión de Usuarios (Clientes)</h1>
        <p className="text-slate-500">Revisa la lista de usuarios, gestiona permisos o aplica bloqueos si es necesario.</p>
      </div>

      <RequesterTable requesters={requesters || []} />
    </div>
  );
}
