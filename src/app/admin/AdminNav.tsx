'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function AdminNav() {
  const pathname = usePathname();

  // Función auxiliar para saber si el enlace está activo
  const isActive = (path: string) => pathname === path;

  return (
    <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0">
      <Link
        href="/admin"
        className={`whitespace-nowrap p-2 rounded text-sm md:text-base transition-colors ${isActive('/admin')
          ? 'bg-blue-600 text-white font-bold shadow-sm'
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
      >
        Dashboard
      </Link>

      <Link
        href="/admin/users"
        className={`whitespace-nowrap p-2 rounded text-sm md:text-base transition-colors ${isActive('/admin/users')
          ? 'bg-blue-600 text-white font-bold shadow-sm'
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
      >
        Validar Coleros
      </Link>

      <Link
        href="/admin/requesters"
        className={`whitespace-nowrap p-2 rounded text-sm md:text-base transition-colors ${isActive('/admin/requesters')
          ? 'bg-blue-600 text-white font-bold shadow-sm'
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
      >
        Validar Clientes
      </Link>

      <Link
        href="/admin/requests"
        className={`whitespace-nowrap p-2 rounded text-sm md:text-base transition-colors ${isActive('/admin/requests')
          ? 'bg-blue-600 text-white font-bold shadow-sm'
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
      >
        Todas las Colas
      </Link>

      <Link
        href="/admin/settings"
        className={`whitespace-nowrap p-2 rounded text-sm md:text-base transition-colors ${isActive('/admin/settings')
          ? 'bg-blue-600 text-white font-bold shadow-sm'
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
      >
        Configuraciones
      </Link>

      {/* <Link
        href="/dashboard"
        className="md:mt-8 text-sm text-slate-500 hover:text-white whitespace-nowrap p-2"
      >
        ← Volver
      </Link> */}
    </nav>
  );
}