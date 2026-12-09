import Link from 'next/link';

export function FloatingWhatsApp() {
  // Reemplaza este número por el de tu negocio (incluye el código de país sin el +)
  const phoneNumber = '51906875977';
  const message = encodeURIComponent('Vengo de la web, necesito ayuda.');
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <Link
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 z-50 flex items-center justify-center gap-2 px-4 py-3 bg-[#25D366] text-white rounded-full shadow-lg hover:bg-[#20ba56] hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2 group"
      aria-label="Contactar por WhatsApp"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        fill="currentColor"
        viewBox="0 0 24 24"
        className="shrink-0"
      >
        <path d="M19.001 4.908A9.817 9.817 0 0 0 11.992 2C6.534 2 2.021 6.502 2.013 11.947c-.003 1.737.458 3.438 1.33 4.93L2 22l5.244-1.37a9.832 9.832 0 0 0 4.744 1.217h.004c5.454 0 9.968-4.502 9.977-9.948a9.836 9.836 0 0 0-2.968-6.991zm-7.009 15.25c-1.467 0-2.906-.393-4.161-1.137l-.299-.177-3.094.808.824-3.011-.194-.31a8.17 8.17 0 0 1-1.251-4.385C3.824 7.423 7.502 3.75 11.996 3.75c2.245.002 4.354.877 5.94 2.467 1.587 1.589 2.46 3.7 2.459 5.945-.002 4.526-3.682 8.196-8.386 8.196zm4.615-6.17c-.253-.127-1.499-.74-1.732-.824-.233-.085-.403-.127-.573.127-.17.253-.655.824-.803.993-.148.169-.297.19-.55.064-.253-.127-1.07-.395-2.039-1.189-.753-.618-1.261-1.381-1.41-1.635-.148-.254-.015-.39.111-.517.113-.114.253-.296.38-.444.127-.148.169-.254.253-.423.085-.169.043-.317-.02-.444-.064-.127-.573-1.381-.785-1.892-.207-.497-.417-.43-.573-.437l-.488-.008c-.17 0-.445.064-.678.318-.233.254-.891.871-.891 2.124s.912 2.467 1.04 2.637c.127.17 1.796 2.742 4.352 3.844 2.19.946 2.87.808 3.355.679.566-.15 1.499-.613 1.71-1.206.211-.593.211-1.101.148-1.206-.062-.105-.232-.169-.485-.296z"/>
      </svg>
      <span className="font-semibold text-sm">¿Te ayudamos?</span>
    </Link>
  );
}