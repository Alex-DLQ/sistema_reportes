import { ESTADO_LABEL } from '../lib/format';

export default function StatusBadge({ estado }) {
  const resuelto = estado === 'RESUELTO';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold tracking-wide ${
        resuelto ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-red-800'
      }`}
    >
      {ESTADO_LABEL[estado] || estado}
    </span>
  );
}
