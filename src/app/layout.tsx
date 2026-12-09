import type { Metadata } from "next";
import { Montserrat, Geist_Mono } from "next/font/google";
import Script from "next/script"; // <-- NUEVO: Importación para el Píxel
import "./globals.css";
import { AutoRefresh } from "@/components/AutoRefresh";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Toaster } from "@/components/ui/sonner";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "QueueOn - Marketplace de Colas",
  description: "Conecta con personas que pueden hacer cola por ti en Lima, Perú",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        {/* NUEVO: PÍXEL DE META (JS principal) */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '2064516844473623');
            fbq('track', 'PageView');
          `}
        </Script>
      </head>
      <body
        className={`${montserrat.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {/* NUEVO: PÍXEL DE META (Fallback de imagen invisible para bloqueadores de JS) */}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=2064516844473623&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>

        {/* 2. INYECTAMOS EL RELOJ FANTASMA (Actualiza cada 2 minutos por defecto) */}
        <AutoRefresh />
        <div className="flex flex-col min-h-screen">
          <Header />
          <main className="container mx-auto px-4 py-6 flex-grow">{children}</main>
          <Footer />
        </div>
        <FloatingWhatsApp />
        <Toaster />
      </body>
    </html>
  );
}
