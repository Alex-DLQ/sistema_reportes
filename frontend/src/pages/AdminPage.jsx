import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import MapView from '../components/MapView';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { mediaUrl } from '../api';
import { codigoReporte, formatFecha } from '../lib/format';

const FILTROS = [
  { id: '', label: 'Todos' },
  { id: 'NO_RESUELTO', label: 'No resueltos' },
  { id: 'RESUELTO', label: 'Resueltos' },
];

export default function AdminPage() {
  const { request } = useAuth();
  const [estado, setEstado] = useState('');
  const [contadores, setContadores] = useState({ total: 0, resueltos: 0, no_resueltos: 0 });
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');

  async function cargar(filtro = estado) {
    setLoading(true);
    setError('');
    try {
      const query = filtro ? `?estado=${filtro}` : '';
      const data = await request(`/api/admin/reportes${query}`);
      setContadores(data.contadores);
      setReportes(data.reportes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    cargar(estado);
  }, [estado]);

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') setSelected(null);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  async function cambiarEstado(nuevo) {
    if (!selected) return;
    setSaving(true);
    setActionError('');
    try {
      const data = await request(`/api/admin/reportes/${selected.id_reporte}/estado`, {
        method: 'PATCH',
        body: { estado: nuevo },
      });
      setSelected(data.reporte);
      await cargar(estado);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const tarjetas = [
    { id: '', label: 'Total', value: contadores.total, tone: 'bg-white' },
    { id: 'NO_RESUELTO', label: 'No resueltos', value: contadores.no_resueltos, tone: 'bg-amber-50' },
    { id: 'RESUELTO', label: 'Resueltos', value: contadores.resueltos, tone: 'bg-emerald-50' },
  ];

  return (
    <Layout eyebrow="Panel administrador" title="Bandeja de reportes">
      <div className="grid gap-3 sm:grid-cols-3">
        {tarjetas.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => setEstado(card.id)}
            className={`rounded-3xl border px-5 py-4 text-left ${card.tone} ${
              estado === card.id ? 'border-forest' : 'border-[#e4dccf]'
            }`}
          >
            <p className="text-sm font-semibold text-stone-600">{card.label}</p>
            <p className="mt-1 text-3xl font-extrabold">{card.value}</p>
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {FILTROS.map((filtro) => (
          <button
            key={filtro.id || 'todos'}
            type="button"
            onClick={() => setEstado(filtro.id)}
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              estado === filtro.id ? 'bg-forest text-white' : 'bg-white text-ink border border-[#e4dccf]'
            }`}
          >
            {filtro.label}
          </button>
        ))}
      </div>

      <section className="mt-5">
        {loading && <p className="text-sm text-stone-600">Cargando bandeja…</p>}
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-800">{error}</p>}
        {!loading && !error && reportes.length === 0 && (
          <div className="rounded-3xl border border-dashed border-[#d9d0c3] bg-white px-6 py-16 text-center">
            <p className="text-lg font-extrabold">No hay reportes en este filtro</p>
          </div>
        )}

        <div className="grid gap-3">
          {reportes.map((reporte) => (
            <button
              key={reporte.id_reporte}
              type="button"
              onClick={() => {
                setActionError('');
                setSelected(reporte);
              }}
              className="grid gap-3 rounded-3xl border border-[#e4dccf] bg-white p-3 text-left sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center"
            >
              <img
                src={mediaUrl(reporte.foto_url)}
                alt=""
                className="h-24 w-full rounded-2xl object-cover sm:h-20"
              />
              <div>
                <p className="text-xs font-bold text-stone-500">{codigoReporte(reporte.id_reporte)}</p>
                <h2 className="font-extrabold">{reporte.titulo}</h2>
                <p className="text-sm text-stone-600">
                  {reporte.autor?.nombres} · {formatFecha(reporte.fecha_creacion)}
                </p>
              </div>
              <StatusBadge estado={reporte.estado} />
            </button>
          ))}
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-6">
          <button type="button" className="absolute inset-0 cursor-default" aria-label="Cerrar" onClick={() => setSelected(null)} />
          <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-paper p-4 shadow-xl sm:rounded-3xl sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  {codigoReporte(selected.id_reporte)}
                </p>
                <h2 className="text-2xl font-extrabold">{selected.titulo}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full bg-white px-3 py-1.5 text-sm font-bold ring-1 ring-[#e4dccf]"
              >
                Cerrar
              </button>
            </div>

            <img
              src={mediaUrl(selected.foto_url)}
              alt={selected.titulo}
              className="max-h-[420px] w-full rounded-2xl object-contain bg-white"
            />

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="space-y-3 text-sm">
                <StatusBadge estado={selected.estado} />
                <p className="whitespace-pre-wrap text-base leading-relaxed">{selected.descripcion}</p>
                <p>
                  <span className="font-bold">Autor: </span>
                  {selected.autor?.nombres} ({selected.autor?.correo})
                </p>
                <p>
                  <span className="font-bold">Referencia: </span>
                  {selected.direccion_ref || 'Sin referencia'}
                </p>
                <p>
                  <span className="font-bold">Creado: </span>
                  {formatFecha(selected.fecha_creacion)}
                </p>
                <p>
                  <span className="font-bold">Actualizado: </span>
                  {formatFecha(selected.fecha_actualizacion)}
                  {selected.admin_gestor ? ` · ${selected.admin_gestor.nombres}` : ''}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    disabled={saving || selected.estado === 'RESUELTO'}
                    onClick={() => cambiarEstado('RESUELTO')}
                    className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                  >
                    Marcar resuelto
                  </button>
                  <button
                    type="button"
                    disabled={saving || selected.estado === 'NO_RESUELTO'}
                    onClick={() => cambiarEstado('NO_RESUELTO')}
                    className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                  >
                    Marcar no resuelto
                  </button>
                </div>
                {actionError && <p className="font-medium text-red-800">{actionError}</p>}
              </div>
              <MapView latitud={selected.latitud} longitud={selected.longitud} />
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
