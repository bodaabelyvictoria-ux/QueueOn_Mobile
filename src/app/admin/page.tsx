import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const { count: pendingProviders } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'provider').eq('verification_status', 'pending');
  const { count: validatedProviders } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'provider').eq('verification_status', 'validated');
  const { count: blockedProviders } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'provider').eq('verification_status', 'blocked');

  const { count: pendingRequesters } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'requester').eq('verification_status', 'pending');
  const { count: validatedRequesters } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'requester').eq('verification_status', 'validated');
  const { count: blockedRequesters } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'requester').eq('verification_status', 'blocked');

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Resumen de Operaciones</h1>
      <p className="text-slate-500">Bienvenido al centro de control para Administradores.</p>

      <h2 className="text-xl font-bold text-slate-800 mt-8 border-b pb-2">Gestión de Coleros (Proveedores)</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/admin/users" className="block transition-transform hover:scale-105">
          <Card className={pendingProviders && pendingProviders > 0 ? 'border-amber-400 bg-amber-50' : ''}>
            <CardHeader><CardTitle className="text-lg">Pendientes</CardTitle></CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-amber-600">{pendingProviders || 0}</p>
              <p className="text-sm text-slate-500 mt-1">Por validar DNI</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/users" className="block transition-transform hover:scale-105">
          <Card className="border-green-200 bg-green-50">
            <CardHeader><CardTitle className="text-lg">Validados</CardTitle></CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-green-600">{validatedProviders || 0}</p>
              <p className="text-sm text-slate-500 mt-1">Aprobados para operar</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/users" className="block transition-transform hover:scale-105">
          <Card className={blockedProviders && blockedProviders > 0 ? 'border-red-300 bg-red-50' : ''}>
            <CardHeader><CardTitle className="text-lg">Bloqueados</CardTitle></CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-red-600">{blockedProviders || 0}</p>
              <p className="text-sm text-slate-500 mt-1">Suspendidos</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <h2 className="text-xl font-bold text-slate-800 mt-8 border-b pb-2">Gestión de Usuarios (Clientes)</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/admin/requesters" className="block transition-transform hover:scale-105">
          <Card className={pendingRequesters && pendingRequesters > 0 ? 'border-amber-400 bg-amber-50' : ''}>
            <CardHeader><CardTitle className="text-lg">Pendientes</CardTitle></CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-amber-600">{pendingRequesters || 0}</p>
              <p className="text-sm text-slate-500 mt-1">Nuevos registros</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/requesters" className="block transition-transform hover:scale-105">
          <Card className="border-green-200 bg-green-50">
            <CardHeader><CardTitle className="text-lg">Validados</CardTitle></CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-green-600">{validatedRequesters || 0}</p>
              <p className="text-sm text-slate-500 mt-1">Usuarios regulares</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/requesters" className="block transition-transform hover:scale-105">
          <Card className={blockedRequesters && blockedRequesters > 0 ? 'border-red-300 bg-red-50' : ''}>
            <CardHeader><CardTitle className="text-lg">Bloqueados</CardTitle></CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-red-600">{blockedRequesters || 0}</p>
              <p className="text-sm text-slate-500 mt-1">Usuarios suspendidos</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}