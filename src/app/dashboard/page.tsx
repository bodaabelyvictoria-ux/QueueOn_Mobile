import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RequestCard } from '@/components/RequestCard';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { sortRequestsByStatus } from '@/lib/utils/sort';
import { calculateCompensation } from '@/lib/utils/compensation'; // <-- NUEVO IMPORT
// Eliminar import del CountdownClock y whitelist ya que estamos en producción
export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="mb-4">Por favor completa tu perfil primero.</p>
        <Link href="/profile"><Button>Ir al Perfil</Button></Link>
      </div>
    );
  }

  // Pantalla de Activación/Bloqueo para Coleros Pendientes
  if (profile.role === 'provider' && profile.verification_status === 'pending') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[75vh] px-4 text-center space-y-6">
        <div className="w-24 h-24 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-2 shadow-inner">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"></path>
          </svg>
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight">
          ¡Completa tus Datos!
        </h1>
        <p className="text-slate-600 max-w-md text-lg leading-relaxed">
          Tu cuenta como colero está <strong>pendiente de validación</strong>. Para poder confirmar tu identidad y activar tu cuenta, necesitamos que llenes tus datos correspondientes.
        </p>
        <div className="bg-slate-50 border border-slate-200 p-5 rounded-md mt-4 max-w-md w-full text-left space-y-3">
          <p className="text-sm text-slate-700 font-medium">
            Por favor ingresa a tu perfil y asegúrate de registrar:
          </p>
          <ul className="list-disc list-inside text-sm text-slate-700 space-y-1 ml-2">
            <li>DNI</li>
            <li>Teléfono</li>
            <li>Distrito de cobertura</li>
            <li>Fotos requeridas (Selfie y foto de tu DNI)</li>
          </ul>
        </div>
        <Link href="/profile">
          <Button size="lg" className="mt-4 px-8 text-md h-12">Ir a Mi Perfil</Button>
        </Link>
      </div>
    );
  }

  // --- DASHBOARD PARA SOLICITANTE (CLIENTE) ---
  if (profile.role === 'requester') {
    const { data: requests } = await supabase
      .from('queue_requests')
      .select('*, district:districts(name), service:services(name)')
      .eq('requester_id', user.id)
      .order('created_at', { ascending: false });

    const sortedRequests = sortRequestsByStatus(requests || []);
    const all = sortedRequests || [];
    const openCount = all.filter((r) => r.status === 'open').length;
    const inProgressCount = all.filter((r) => ['accepted', 'in_progress', 'awaiting_confirmation'].includes(r.status)).length;
    const completedCount = all.filter((r) => r.status === 'completed').length;
    const recent = all.slice(0, 5);

    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Panel</h1>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Abiertas</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{openCount}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">En Progreso</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{inProgressCount}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Completadas</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{completedCount}</p></CardContent>
          </Card>
        </div>
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Solicitudes Recientes</h2>
            <Link href="/requests/new"><Button size="sm">Nueva Solicitud</Button></Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-muted-foreground">No hay solicitudes aún.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((r) => (
                <RequestCard key={r.id} request={r} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- DASHBOARD PARA PROVEEDOR (COLERO) ---
  const [
    { data: openRequests },
    { data: activeJobs },
    { data: completedJobs }
  ] = await Promise.all([
    supabase
      .from('queue_requests')
      .select('*, district:districts(name), service:services(name)')
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('queue_requests')
      .select('*, district:districts(name), service:services(name)')
      .eq('provider_id', user.id)
      .in('status', ['accepted', 'in_progress', 'awaiting_confirmation'])
      .order('updated_at', { ascending: false }),
    supabase
      .from('queue_requests')
      .select('*, district:districts(name), service:services(name)')
      .eq('provider_id', user.id)
      .eq('status', 'completed')
  ]);

  const earnings = (completedJobs || []).reduce((sum, request) => {
    const { totalCompensation } = calculateCompensation(request);
    return sum + totalCompensation;
  }, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Panel</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Trabajos Activos</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{activeJobs?.length || 0}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Completados</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{completedJobs?.length || 0}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Ganancias</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">S/ {earnings.toFixed(2)}</p></CardContent>
        </Card>
      </div>
      <div>
        <h2 className="text-lg font-semibold mb-4">Solicitudes Disponibles</h2>
        {!openRequests?.length ? (
          <p className="text-muted-foreground">No hay solicitudes abiertas.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {openRequests.map((r) => (
              <RequestCard key={r.id} request={r} />
            ))}
          </div>
        )}
      </div>
      {activeJobs && activeJobs.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Trabajos Activos</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeJobs.map((r) => (
              <RequestCard key={r.id} request={r} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}