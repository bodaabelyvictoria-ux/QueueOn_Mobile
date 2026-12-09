import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { logout } from '@/app/actions/auth';
import type { Profile } from '@/lib/types';


import { headers } from 'next/headers';

export async function Header() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '';
  const isUpdatePasswordPage = pathname === '/auth/update-password';

  let profile: Profile | null = null;
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    profile = data;
  }

  return (
    <header className="border-b">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/" className="p-4 flex items-center shrink-0">
          <Image
            src="/Logo.png"
            alt="QueueOn Logo"
            width={135}
            height={40}
            priority
            className="min-w-[135px] w-[135px] h-auto object-contain"
          />
        </Link>

        {user && profile && !isUpdatePasswordPage ? (
          <div className="flex items-center gap-4">

            <nav className="hidden md:flex items-center gap-4 text-sm">
              {profile.role === 'requester' ? (
                <>
                  <Link href="/requests">Mis Solicitudes</Link>
                  <Link href="/requests/new">Nueva Solicitud</Link>
                </>
              ) : (
                <>
                  <Link href="/requests">Solicitudes Abiertas</Link>
                  <Link href="/my-jobs">Mis Trabajos</Link>
                </>
              )}
              <Link href="/dashboard">Panel</Link>
            </nav>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {profile.full_name?.charAt(0)?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">

                <DropdownMenuItem asChild>
                  <Link href="/profile">Perfil</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard">Panel</Link>
                </DropdownMenuItem>
                {profile.role === 'admin' ? (
                  <DropdownMenuItem asChild>
                    <Link href="/admin">Admin</Link>
                  </DropdownMenuItem>
                ) : null}

                {/* Mobile nav items */}
                <DropdownMenuItem asChild className="md:hidden">
                  <Link href="/requests">
                    {profile.role === 'requester' ? 'Mis Solicitudes' : 'Solicitudes Abiertas'}
                  </Link>
                </DropdownMenuItem>
                {profile.role === 'requester' && (
                  <DropdownMenuItem asChild className="md:hidden">
                    <Link href="/requests/new">Nueva Solicitud</Link>
                  </DropdownMenuItem>
                )}
                {profile.role === 'provider' && (
                  <DropdownMenuItem asChild className="md:hidden">
                    <Link href="/my-jobs">Mis Trabajos</Link>
                  </DropdownMenuItem>
                )}

                <form action={logout}>
                  <DropdownMenuItem asChild>
                    <button type="submit" className="w-full text-left text-red-600 font-medium">
                      Cerrar Sesión
                    </button>
                  </DropdownMenuItem>
                </form>

              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <Link href="/auth">
            <Button variant="link" size="sm">Iniciar Sesión</Button>
          </Link>
        )}
      </div>
    </header>
  );
}