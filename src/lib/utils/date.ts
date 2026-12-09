export function formatLimaDate(dateString: string | null | undefined) {
  if (!dateString) return '---';

  const date = new Date(dateString);

  // Forzamos la zona horaria de Lima y el formato de Perú
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: 'America/Lima',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true, // Formato AM/PM
  }).format(date).toUpperCase(); // Para que salga "AM/PM" en lugar de "a. m."
}