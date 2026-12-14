import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import MapPicker from '../components/MapPicker';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { mediaUrl } from '../api';
import { formatFecha } from '../lib/format';

const MAX_FOTO = 5 * 1024 * 1024;
const TIPOS = ['image/jpeg', 'image/png', 'image/webp'];

export default function UsuarioPage() {
  const { request } = useAuth();
  const [tab, setTab] = useState('nuevo');
  const [reportes, setReportes] = useState([]);
  const [listError, setListError] = useState('');
  const [loadingList, setLoadingList] = useState(true);

  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [referencia, setReferencia] = useState('');
  const [foto, setFoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [position, setPosition] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [geoError, setGeoError] = useState('');
  const [formError, setFormError] = useState('');
  const [okMsg, setOkMsg] = useState('');
  const [saving, setSaving] = useState(false);

  async function cargarMios() {
    setLoadingList(true);
    setListError('');
    try {
      const data = await request('/api/reportes/mios');
      setReportes(data.reportes);
    } catch (error) {
      setListError(error.message);
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    cargarMios();
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function onFoto(event) {
    const file = event.target.files?.[0];
    setFormError('');
    if (!file) {
      setFoto(null);
      setPreview('');
      return;
    }
    if (!TIPOS.includes(file.type)) {
      setFormError('La foto debe ser JPG, PNG o WebP.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_FOTO) {
      setFormError('La foto no puede superar 5 MB.');
      event.target.value = '';
      return;
    }
    setFoto(file);
    setPreview(URL.createObjectURL(file));
  }

  function usarUbicacion() {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Este navegador no permite geolocalización.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setPosition(next);
        setFlyTarget({ ...next, zoom: 16, token: Date.now() });
      },
      () => setGeoError('No se pudo obtener tu ubicación. Puedes marcar el punto en el mapa.')
    );
  }

  function limpiarFormulario(input) {
    setTitulo('');
    setDescripcion('');
    setReferencia('');
    setFoto(null);
    setPreview('');
    setPosition(null);
    if (input) input.value = '';
  }

  async function onSubmit(event) {
    event.preventDefault();
    setFormError('');
    setOkMsg('');
    if (!titulo.trim() || titulo.trim().length > 120) {
      setFormError('El título es obligatorio y admite hasta 120 caracteres.');
      return;
    }
    if (!descripcion.trim() || descripcion.trim().length > 500) {
      setFormError('La descripción es obligatoria y admite hasta 500 caracteres.');
      return;
    }
    if (referencia.trim().length > 200) {
      setFormError('La referencia admite hasta 200 caracteres.');
      return;
    }
    if (!foto) {
      setFormError('Adjunta una foto de la incidencia.');
      return;
    }
    if (!position) {
      setFormError('Marca la ubicación con el botón o haciendo clic en el mapa.');
      return;
    }

    const form = new FormData();
    form.append('titulo', titulo.trim());
    form.append('descripcion', descripcion.trim());
    form.append('direccion_ref', referencia.trim());
    form.append('latitud', String(position.lat));
    form.append('longitud', String(position.lng));
    form.append('foto', foto);

    setSaving(true);
    try {
      await request('/api/reportes', { method: 'POST', form });
      limpiarFormulario(event.target.elements.foto);
      setOkMsg('Reporte enviado. Quedó como no resuelto.');
      await cargarMios();
      setTab('mios');
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Layout eyebrow="Panel de usuario" title="Mis incidencias">
      <div className="mb-5 flex gap-2">
        {[
          ['nuevo', 'Nuevo reporte'],
          ['mios', 'Mis reportes'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              tab === id ? 'bg-forest text-white' : 'bg-white text-ink border border-[#e4dccf]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'nuevo' ? (
        <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-4 rounded-3xl border border-[#e4dccf] bg-white p-5">
            <label className="block text-sm font-semibold">
              <span className="flex items-center justify-between">
                Título
                <span className="font-medium text-stone-500">{titulo.length}/120</span>
              </span>
              <input
                value={titulo}
                onChange={(event) => setTitulo(event.target.value)}
                maxLength={120}
                required
                className="mt-1 w-full rounded-xl border border-[#e4dccf] px-3 py-2.5 outline-none ring-leaf focus:ring-2"
              />
            </label>

            <label className="block text-sm font-semibold">
              <span className="flex items-center justify-between">
                Descripción
                <span className="font-medium text-stone-500">{descripcion.length}/500</span>
              </span>
              <textarea
                value={descripcion}
                onChange={(event) => setDescripcion(event.target.value)}
                maxLength={500}
                required
                rows={5}
                className="mt-1 w-full rounded-xl border border-[#e4dccf] px-3 py-2.5 outline-none ring-leaf focus:ring-2"
              />
            </label>

            <label className="block text-sm font-semibold">
              <span className="flex items-center justify-between">
                Referencia
                <span className="font-medium text-stone-500">{referencia.length}/200</span>
              </span>
              <input
                value={referencia}
                onChange={(event) => setReferencia(event.target.value)}
                maxLength={200}
                placeholder="Frente al pabellón, poste, cruce…"
                className="mt-1 w-full rounded-xl border border-[#e4dccf] px-3 py-2.5 outline-none ring-leaf focus:ring-2"
              />
            </label>

            <div>
              <span className="text-sm font-semibold">Foto</span>
              <input
                name="foto"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onFoto}
                className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#e7f3ec] file:px-3 file:py-2 file:font-bold file:text-forest"
              />
              {preview && (
                <img src={preview} alt="Vista previa del reporte" className="mt-3 h-40 w-full rounded-2xl object-cover" />
              )}
            </div>

            {formError && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-800">{formError}</p>}
            {okMsg && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">{okMsg}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-leaf px-4 py-3 text-sm font-bold text-white hover:bg-[#18663f] disabled:opacity-60"
            >
              {saving ? 'Enviando…' : 'Enviar reporte'}
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold">Ubicación</p>
              <button
                type="button"
                onClick={usarUbicacion}
                className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-forest ring-1 ring-[#d5e5db]"
              >
                Usar mi ubicación
              </button>
            </div>
            <p className="text-sm text-stone-600">Haz clic en el mapa para colocar o mover el pin.</p>
            <MapPicker position={position} onChange={setPosition} flyTarget={flyTarget} />
            <p className="text-xs text-stone-500">
              {position
                ? `Lat ${position.lat.toFixed(6)} · Lng ${position.lng.toFixed(6)}`
                : 'Todavía no hay un punto seleccionado.'}
            </p>
            {geoError && <p className="text-sm font-medium text-red-800">{geoError}</p>}
          </div>
        </form>
      ) : (
        <section>
          {loadingList && <p className="text-sm text-stone-600">Cargando reportes…</p>}
          {listError && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-800">{listError}</p>}
          {!loadingList && !listError && reportes.length === 0 && (
            <div className="rounded-3xl border border-dashed border-[#d9d0c3] bg-white px-6 py-16 text-center">
              <p className="text-lg font-extrabold">Aún no envías reportes</p>
              <p className="mt-1 text-sm text-stone-600">Cuando registres una incidencia aparecerá aquí.</p>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reportes.map((reporte) => (
              <article key={reporte.id_reporte} className="overflow-hidden rounded-3xl border border-[#e4dccf] bg-white">
                <img
                  src={mediaUrl(reporte.foto_url)}
                  alt={reporte.titulo}
                  className="h-44 w-full object-cover"
                />
                <div className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-extrabold leading-snug">{reporte.titulo}</h2>
                    <StatusBadge estado={reporte.estado} />
                  </div>
                  <p className="text-xs font-medium text-stone-500">{formatFecha(reporte.fecha_creacion)}</p>
                  {reporte.direccion_ref && <p className="text-sm text-stone-600">{reporte.direccion_ref}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}
