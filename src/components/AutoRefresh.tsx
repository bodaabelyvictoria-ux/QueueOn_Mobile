'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function AutoRefresh({ intervalMinutes = 2 }: { intervalMinutes?: number }) {
  const router = useRouter();

  useEffect(() => {
    const intervalMs = intervalMinutes * 60 * 1000;

    // EL RELOJ NORMAL: Cada 2 minutos actualiza (si la pestaña está visible)
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        router.refresh();
      }
    }, intervalMs);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        router.refresh();
      }
    };

    // Le decimos al navegador que escuche cuando el usuario entra o sale de la pestaña
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Limpieza al desmontar el componente
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [router, intervalMinutes]);

  return null;
}