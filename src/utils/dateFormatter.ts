/**
 * Utilitários para formatação de datas e horas no formato de Moçambique
 * Formato: dd/MM/yyyy HH:mm (pt-PT / pt-MZ)
 * IMPORTANTE: Todas as horas são formatadas no padrão 24 horas (hour12: false)
 */

export const LOCALE = "pt-PT";
export const TIMEZONE = "Africa/Maputo";

/**
 * Formata data e hora completa
 * Exemplo: 25/10/2024 14:30
 */
export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  
  return new Intl.DateTimeFormat(LOCALE, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIMEZONE,
  }).format(d);
}

/**
 * Formata apenas a data
 * Exemplo: 25/10/2024
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  
  return new Intl.DateTimeFormat(LOCALE, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: TIMEZONE,
  }).format(d);
}

/**
 * Formata apenas a hora
 * Exemplo: 14:30
 */
export function formatTime(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  
  return new Intl.DateTimeFormat(LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIMEZONE,
  }).format(d);
}

/**
 * Formata data e hora com formato longo
 * Exemplo: 25 de outubro de 2024 às 14:30
 */
export function formatDateTimeLong(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  
  const dateStr = new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIMEZONE,
  }).format(d);
  
  const timeStr = new Intl.DateTimeFormat(LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIMEZONE,
  }).format(d);
  
  return `${dateStr} às ${timeStr}`;
}

/**
 * Converte data e hora para formato ISO string (para inputs datetime-local)
 * Exemplo: 2024-10-25T14:30
 */
export function toDateTimeLocalString(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Formata data relativa (ex: "há 2 horas", "ontem", etc)
 */
export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffInMs = now.getTime() - d.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInMinutes < 1) {
    return "agora mesmo";
  } else if (diffInMinutes < 60) {
    return `há ${diffInMinutes} minuto${diffInMinutes !== 1 ? "s" : ""}`;
  } else if (diffInHours < 24) {
    return `há ${diffInHours} hora${diffInHours !== 1 ? "s" : ""}`;
  } else if (diffInDays === 1) {
    return "ontem";
  } else if (diffInDays < 7) {
    return `há ${diffInDays} dias`;
  } else {
    return formatDate(d);
  }
}
