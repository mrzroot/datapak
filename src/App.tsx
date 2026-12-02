import { useEffect, useState } from 'react';
import { label } from './lib/i18n';
import { AppShell } from './pages/AppShell';
import { LandingPage } from './pages/LandingPage';
import { useDataStore } from './store/useDataStore';

function parseHash(): { mode: 'landing' | 'app'; tab: string } {
  const h = window.location.hash.replace(/^#/, '');
  if (h.startsWith('/app')) {
    return { mode: 'app', tab: h.split('/')[2] || 'workspace' };
  }
  return { mode: 'landing', tab: 'workspace' };
}

export function App() {
  const { lang, theme, setLang, setTheme } = useDataStore();
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'fa' || q === 'en') setLang(q);
  }, [setLang]);

  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr'; }, [lang]);
  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); }, [theme]);
  useEffect(() => {
    const fn = () => setRoute(parseHash());
    window.addEventListener('hashchange', fn);
    return () => window.removeEventListener('hashchange', fn);
  }, []);

  const go = (p: string) => { window.location.hash = p; setRoute(parseHash()); };

  return (
    <>
      <header className="dp-header">
        <div className="dp-header-in">
          <a href="#/" className="dp-brand" onClick={(e) => { e.preventDefault(); go('/'); }}>
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="6" fill="var(--ink)" />
              <rect x="7" y="7" width="7" height="7" rx="1.5" fill="var(--cobalt)" />
              <rect x="18" y="7" width="7" height="7" rx="1.5" fill="#22d3ee" />
              <rect x="7" y="18" width="7" height="7" rx="1.5" fill="var(--violet)" />
              <rect x="18" y="18" width="7" height="7" rx="1.5" fill="var(--emerald)" />
            </svg>
            <span>{label(lang, 'brand')}</span>
          </a>
          <div className="dp-actions">
            <button className="btn sm" onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}>{lang === 'fa' ? 'EN' : 'فا'}</button>
            <button className="btn sm" onClick={() => setTheme(theme === 'auto' ? 'light' : theme === 'light' ? 'dark' : 'auto')}>{theme}</button>
            {route.mode === 'landing' ? (
              <button className="btn sm primary" onClick={() => go('/app/workspace')}>{label(lang, 'openApp')}</button>
            ) : (
              <button className="btn sm" onClick={() => go('/')}>{label(lang, 'backIntro')}</button>
            )}
          </div>
        </div>
      </header>
      {route.mode === 'landing' ? <LandingPage onOpenApp={(t) => go(`/app/${t || 'workspace'}`)} /> : <AppShell tab={route.tab} onNavigate={(t) => go(`/app/${t}`)} />}
    </>
  );
}
