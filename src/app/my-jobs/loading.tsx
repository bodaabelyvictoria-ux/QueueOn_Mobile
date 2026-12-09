import { LoadingSpinner } from '@/components/LoadingSpinner';

export default function Loading() {
  // Next.js automáticamente mostrará este componente 
  // mientras el Server Component (page.tsx) resuelve sus datos.
  return <LoadingSpinner textFooter="Cargando mis Trabajos..." />;
}