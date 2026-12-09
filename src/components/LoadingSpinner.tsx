import Image from 'next/image';

export function LoadingSpinner({ textFooter = 'Cargando...' }: { textFooter?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
      <Image
        src="/LogoShort.png"
        alt="Cargando..."
        width={64}
        height={64}
        priority
        className="w-16 h-16 animate-spin"
      />
      <p className="text-sm text-muted-foreground animate-pulse">{textFooter}</p>
    </div>
  );
}