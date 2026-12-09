import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', request.nextUrl.pathname);

  let response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request: { headers: requestHeaders },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  //  Protección de rutas públicas (Evitar doble login) 
  if (user && request.nextUrl.pathname.startsWith('/auth')) {
    // Permitir acceso a actualizar contraseña y al callback incluso si ya hay sesión
    const isUpdatePassword = request.nextUrl.pathname === '/auth/update-password';
    const isCallback = request.nextUrl.pathname === '/auth/callback';

    if (!isUpdatePassword && !isCallback) {
      // Si ya está logueado e intenta ir a /auth (login/register), lo mandamos al dashboard
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }
  // NUEVO: RF 6.1 Protección de Rutas Admin
  // Si alguien intenta entrar a CUALQUIER ruta que empiece con /admin
  if (request.nextUrl.pathname.startsWith('/admin')) {

    // 1. Si no está logueado, manda al login
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // 2. Buscamos su rol en la tabla perfiles
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    // 3. Si su rol NO es admin, manda al dashboard normal de clientes/coleros
    if (profile?.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }
  // ----------------------------------------------

  return response;
}

// Esto le dice a Next.js en qué rutas debe ejecutarse el guardia
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};