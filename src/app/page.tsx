import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
      <h1 className="text-4xl font-bold bg-brand-gradient bg-clip-text text-transparent">QueueOn</h1>
      <p className="text-xl text-muted-foreground max-w-md">
        ¿Necesitas que alguien haga cola por ti? ¿O quieres ganar dinero haciendo cola?
        Conecta con personas en Lima, Perú.
      </p>
      <div className="flex gap-4">
        <Link href="/auth">
          <Button size="lg">Comenzar</Button>
        </Link>
      </div>
    </div>
  );
}
