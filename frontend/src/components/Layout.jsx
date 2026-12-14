import { useAuth } from '../context/AuthContext';

export default function Layout({ eyebrow, title, children }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-[#e4dccf] bg-[#f7f4ee]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-forest text-sm font-extrabold text-white">
              R
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-leaf">{eyebrow}</p>
              <h1 className="text-base font-extrabold leading-tight text-ink sm:text-lg">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-ink">{user?.nombres}</p>
              <p className="text-xs text-stone-500">{user?.rol === 'ADMIN' ? 'Administrador' : 'Usuario'}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-full border border-[#d9d0c3] bg-white px-3 py-1.5 text-sm font-semibold text-ink hover:bg-stone-50"
            >
              Salir
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
