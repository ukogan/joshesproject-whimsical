import { useState, FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const { isAuthenticated, login, loginError, isLoggingIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/projects" replace />;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    login({ username, password });
  };

  return (
    <div className="min-h-screen pond-bg flex items-center justify-center relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-10 left-10 text-6xl animate-bounce" style={{ animationDelay: '-1s' }}>🪷</div>
      <div className="absolute top-20 right-20 text-4xl animate-bounce" style={{ animationDelay: '-2s' }}>🌸</div>
      <div className="absolute bottom-20 left-20 text-5xl animate-bounce" style={{ animationDelay: '-0.5s' }}>🐸</div>
      <div className="absolute bottom-10 right-10 text-4xl animate-bounce" style={{ animationDelay: '-3s' }}>🌺</div>

      {/* Water ripples */}
      <div className="water-ripple" style={{ top: '30%', left: '20%' }} />
      <div className="water-ripple" style={{ bottom: '20%', right: '15%', animationDelay: '-2s' }} />

      <div className="w-full max-w-sm relative z-10">
        {/* Lily pad login container */}
        <div className="lily-pad-login p-8 rounded-[50%_50%_45%_55%_/_52%_48%_55%_45%] bg-gradient-to-br from-emerald-700/90 via-emerald-800/90 to-emerald-900/90 border-2 border-emerald-600/30 shadow-2xl backdrop-blur-sm">
          <div className="text-center mb-6">
            <span className="text-5xl block mb-2">🐸</span>
            <h1 className="text-2xl font-serif text-emerald-100">
              Welcome to the Pond
            </h1>
            <p className="text-emerald-300/60 text-sm italic mt-1">
              Where projects flourish...
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm text-emerald-300/80 mb-1">
                🪪 Pond Keeper Name
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 bg-emerald-950/50 border-2 border-emerald-600/40 rounded-full text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-400/60"
                placeholder="Enter your name..."
                required
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm text-emerald-300/80 mb-1">
                🔑 Secret Ribbit
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 bg-emerald-950/50 border-2 border-emerald-600/40 rounded-full text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-400/60"
                placeholder="••••••••"
                required
              />
            </div>

            {loginError && (
              <div className="text-amber-300 text-sm text-center">
                🥀 The pond doesn't recognize you...
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-full font-medium hover:from-emerald-400 hover:to-emerald-500 transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoggingIn ? (
                <>
                  <span className="animate-bounce">🐸</span>
                  Hopping in...
                </>
              ) : (
                <>
                  🪷 Enter the Pond
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
