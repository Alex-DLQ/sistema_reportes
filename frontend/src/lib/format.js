export function formatFecha(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function codigoReporte(id) {
  return `#${String(id).padStart(4, '0')}`;
}

export const ESTADO_LABEL = {
  RESUELTO: 'Resuelto',
  NO_RESUELTO: 'No resuelto',
};
