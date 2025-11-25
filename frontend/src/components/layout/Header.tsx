import { Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useStaleCount } from '../../hooks/useProjects';

export default function Header() {
  const { user, logout } = useAuth();
  const { data: staleData } = useStaleCount();

  return (
    <header className="bg-emerald-950/80 border-b border-emerald-800/50 backdrop-blur-sm relative overflow-hidden">
      {/* Decorative water ripple effect */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 via-transparent to-emerald-400/20" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-6">
            <Link to="/projects" className="flex items-center gap-2 text-xl font-serif text-emerald-100 hover:text-white transition-colors">
              <span className="text-2xl">🐸</span>
              <span>The Pond</span>
            </Link>
            <nav className="flex items-center gap-4">
              <Link
                to="/projects"
                className="flex items-center gap-1.5 text-emerald-300/80 hover:text-emerald-100 transition-colors text-sm"
              >
                <span>🪷</span>
                Lily Pads
              </Link>
              <Link
                to="/projects/new"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700/50 border border-emerald-600/50 rounded-full text-emerald-100 hover:bg-emerald-600/50 transition-colors text-sm"
              >
                <span>✨</span>
                New Journey
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {staleData && staleData.count > 0 && (
              <Link
                to="/projects?stale_only=true"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-900/40 border border-amber-700/50 text-amber-300 rounded-full text-sm hover:bg-amber-800/50 transition-colors"
              >
                <span>🍂</span>
                {staleData.count} wilted
              </Link>
            )}

            <div className="flex items-center gap-2 text-sm text-emerald-300/70">
              <span>🐸</span>
              {user?.displayName}
            </div>

            <button
              onClick={() => logout()}
              className="flex items-center gap-1.5 text-emerald-400/60 hover:text-emerald-200 transition-colors text-sm"
              title="Leave the pond"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
