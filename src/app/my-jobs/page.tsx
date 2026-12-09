import { createClient } from '@/lib/supabase/server';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RequestCard } from '@/components/RequestCard';

export default async function MyJobsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: active } = await supabase
    .from('queue_requests')
    .select('*, district:districts(name), service:services(name)')
    .eq('provider_id', user.id)
    .in('status', ['accepted', 'in_progress', 'awaiting_confirmation'])
    .order('updated_at', { ascending: false });

  const { data: completed } = await supabase
    .from('queue_requests')
    .select('*, district:districts(name), service:services(name)')
    .eq('provider_id', user.id)
    .eq('status', 'completed')
    .order('updated_at', { ascending: false });

  const { data: cancelled } = await supabase
    .from('queue_requests')
    .select('*, district:districts(name), service:services(name)')
    .eq('provider_id', user.id)
    .eq('status', 'cancelled')
    .order('updated_at', { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Mis Trabajos</h1>
      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Activos ({active?.length || 0})</TabsTrigger>
          <TabsTrigger value="completed">Completados ({completed?.length || 0})</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelados ({cancelled?.length || 0})</TabsTrigger>
        </TabsList>
        <TabsContent value="active" className="mt-4">
          {!active?.length ? (
            <p className="text-muted-foreground">No hay trabajos activos.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {active.map((r) => (
                <RequestCard key={r.id} request={r} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="completed" className="mt-4">
          {!completed?.length ? (
            <p className="text-muted-foreground">No hay trabajos completados.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {completed.map((r) => (
                <RequestCard key={r.id} request={r} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="cancelled" className="mt-4">
          {!cancelled?.length ? (
            <p className="text-muted-foreground">No hay trabajos cancelados.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cancelled.map((r) => (
                <RequestCard key={r.id} request={r} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
