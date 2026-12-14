import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const INITIAL = { nombres: '', correo: '', password: '', confirmar: '' };

export default function AuthPage() {
  const { user, ready, establish } = useAuth();
  const navigate = useNavigate();
  const [modo, setModo] = useState('login');
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (ready && user) {
    return <Navigate to={user.rol === 'ADMIN' ? '/admin' : '/usuario'} replace />;
  }

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError('');

    if (modo === 'registro') {
      if (!form.nombres.trim()) {
        setError('Escribe tus nombres.');
        return;
      }
      if (form.password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres.');
        return;
      }
      if (form.password !== form.confirmar) {
        setError('Las contraseñas no coinciden.');
        return;
      }
    }

    setLoading(true);
    try {
      const path = modo === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        modo === 'login'
          ? { correo: form.correo, password: form.password }
          : { nombres: form.nombres, correo: form.correo, password: form.password };
      const data = await api(path, { method: 'POST', body });
      establish(data.token, data.usuario);
      navigate(data.usuario.rol === 'ADMIN' ? '/admin' : '/usuario', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-forest px-12 py-10 text-white lg:flex">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-200">Gestión de incidencias</p>
          <h1 className="mt-6 max-w-md text-5xl font-extrabold leading-[1.05]">
            Reporta lo que ocurre. Sigue hasta que se resuelva.
          </h1>
          <p className="mt-6 max-w-md text-lg text-emerald-50/90">
            Foto, ubicación y descripción en un solo envío. El administrador cambia el estado cuando la incidencia queda atendida.
          </p>
        </div>
        <p className="text-sm text-emerald-100/80">OpenStreetMap · acceso por roles USUARIO y ADMIN</p>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf">Sistema de reportes</p>
            <h1 className="mt-2 text-3xl font-extrabold text-ink">Incidencias</h1>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-full bg-[#e7e1d6] p-1">
            {[
              ['login', 'Ingresar'],
              ['registro', 'Crear cuenta'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setModo(id);
                  setError('');
                }}
                className={`rounded-full px-4 py-2 text-sm font-bold ${
                  modo === id ? 'bg-white text-ink shadow-sm' : 'text-stone-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-[#e4dccf] bg-white p-6 shadow-sm">
            {modo === 'registro' && (
              <label className="block text-sm font-semibold">
                Nombres
                <input
                  name="nombres"
                  value={form.nombres}
                  onChange={update}
                  maxLength={100}
                  required
                  className="mt-1 w-full rounded-xl border border-[#e4dccf] px-3 py-2.5 outline-none ring-leaf focus:ring-2"
                />
              </label>
            )}
            <label className="block text-sm font-semibold">
              Correo
              <input
                name="correo"
                type="email"
                value={form.correo}
                onChange={update}
                maxLength={120}
                required
                autoComplete="email"
                className="mt-1 w-full rounded-xl border border-[#e4dccf] px-3 py-2.5 outline-none ring-leaf focus:ring-2"
              />
            </label>
            <label className="block text-sm font-semibold">
              Contraseña
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={update}
                minLength={6}
                maxLength={100}
                required
                autoComplete={modo === 'login' ? 'current-password' : 'new-password'}
                className="mt-1 w-full rounded-xl border border-[#e4dccf] px-3 py-2.5 outline-none ring-leaf focus:ring-2"
              />
            </label>
            {modo === 'registro' && (
              <label className="block text-sm font-semibold">
                Confirmar contraseña
                <input
                  name="confirmar"
                  type="password"
                  value={form.confirmar}
                  onChange={update}
                  minLength={6}
                  maxLength={100}
                  required
                  className="mt-1 w-full rounded-xl border border-[#e4dccf] px-3 py-2.5 outline-none ring-leaf focus:ring-2"
                />
              </label>
            )}

            {error && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-800" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !ready}
              className="w-full rounded-xl bg-forest px-4 py-3 text-sm font-bold text-white hover:bg-[#0c2b22] disabled:opacity-60"
            >
              {loading ? 'Espera…' : modo === 'login' ? 'Entrar' : 'Registrarme'}
            </button>
          </form>

          <p className="mt-4 rounded-2xl bg-[#e7f3ec] px-4 py-3 text-sm text-forest">
            Cuenta administrador de prueba:{' '}
            <span className="font-bold">admin@unap.edu.pe</span> / <span className="font-bold">Admin123!</span>
          </p>
        </div>
      </section>
    </div>
  );
}
