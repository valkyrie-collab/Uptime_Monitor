import { Link, useLocation } from 'react-router-dom';
import bgImage from '../assets/background_image.jpg';

export default function Layout({ children }) {
  const { pathname } = useLocation();

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed relative"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      {/* Light atmospheric veil so cool edges & warm core stay luminous while text stays crisp */}
      <div className="min-h-screen bg-linear-to-b from-white/20 via-transparent to-slate-900/10 flex flex-col">
        <header className="sticky top-0 z-30 px-4 pt-4">
          <div className="max-w-5xl mx-auto glass-panel px-5 py-3 flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2.5 group">
              <span className="h-3 w-3 rounded-full bg-linear-to-tr from-orange-500 to-amber-300 ring-4 ring-amber-400/25" />
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                Uptime Monitor
              </span>
            </Link>

            <nav className="flex items-center gap-2">
              <Link
                to="/"
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                  pathname === '/'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-white/60 hover:text-slate-950'
                }`}
              >
                Dashboard
              </Link>
              <Link to="/monitors/new" className="glass-btn-primary">
                + New Monitor
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}