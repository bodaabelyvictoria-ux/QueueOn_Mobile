import Link from 'next/link';
import Image from 'next/image';

export function Footer() {
  return (
    <footer className="w-full border-t bg-gray-50 py-8 mt-8">
      <div className="container mx-auto px-4 flex flex-col items-center justify-center space-y-4">
        {/* Logo de la marca con área de seguridad visual */}
        <Link href="/" className="p-4 block">
          <Image
            src="/Logo.png"
            alt="QueueOn Logo"
            width={135}
            height={40}
            className="min-w-[135px] w-[135px] h-auto object-contain"
          />
        </Link>
        
        <div className="text-sm text-gray-500 text-center">
          &copy; {new Date().getFullYear()} QueueOn. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
}
