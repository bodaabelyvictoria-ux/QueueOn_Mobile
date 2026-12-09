import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AdminNav } from './AdminNav';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Segunda capa de seguridad (Server Component)
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-100">
      {/* Menú Lateral del Admin */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 p-4 md:p-6 flex flex-col md:flex-col gap-2 shadow-md z-10">
        <div className="flex items-center justify-between md:mb-4">
          <h2 className="text-white font-bold text-xl">Administrador</h2>
        </div>
        <AdminNav />
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 p-4 md:p-8 w-full overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}