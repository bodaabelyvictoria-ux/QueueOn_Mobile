import { createClient } from '@/lib/supabase/server';
import { RequestCard } from '@/components/RequestCard';
import type { QueueRequest } from '@/lib/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { sortRequestsByStatus } from '@/lib/utils/sort';

export default async function RequestsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  let requests: QueueRequest[] = [];

  if (profile?.role === 'requester') {
    const { data } = await supabase
      .from('queue_requests')
      .select('*, district:districts(name), service:services(name)')
      .eq('requester_id', user.id)
      .order('created_at', { ascending: false });
    requests = sortRequestsByStatus(data || []);
  } else {
    const { data } = await supabase
      .from('queue_requests')
      .select('*, district:districts(name), service:services(name)')
      .eq('status', 'open')
      .order('created_at', { ascending: false });
    requests = data || [];
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          {profile?.role === 'requester' ? 'Mis Solicitudes' : 'Solicitudes Abiertas'}
        </h1>
        {profile?.role === 'requester' && (
          <Link href="/requests/new">
            <Button>Nueva Solicitud</Button>
          </Link>
        )}
      </div>
      {requests.length === 0 ? (
        <p className="text-muted-foreground">No se encontraron solicitudes.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {requests.map((r) => (
            <RequestCard key={r.id} request={r} />
          ))}
        </div>
      )}
    </div>
  );
}
