import { useEffect, useLayoutEffect, useState } from 'react';
import { label } from './lib/i18n';
import type { ThemeMode } from './types';
import { AppShell } from './pages/AppShell';
import { LandingPage } from './pages/LandingPage';
import { useDataStore } from './store/useDataStore';

const appTabs = ['workspace', 'clean', 'pii', 'diff', 'charts'];

function parseHash(): { mode: 'landing' | 'app'; tab: string } {
  const [, mode, requestedTab] = window.location.hash.slice(1).split('/');
  const tab = appTabs.includes(requestedTab) ? requestedTab : 'workspace';
  return { mode: mode === 'app' ? 'app' : 'landing', tab };
}

export function App() {
  const { lang, theme, setLang, setTheme } = useDataStore();
  const [route, setRoute] = useState(parseHash);

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = theme;
  }, [lang, theme]);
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
            <button className="btn sm" type="button" lang={lang === 'fa' ? 'en' : 'fa'}
              aria-label={lang === 'fa' ? 'English' : 'فارسی'} onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}>{lang === 'fa' ? 'English' : 'فارسی'}</button>
            <select className="btn sm" aria-label={lang === 'fa' ? 'پوسته' : 'Theme'} value={theme}
              onChange={event => setTheme(event.target.value as ThemeMode)}>
              <option value="auto">{lang === 'fa' ? 'پوسته سیستم' : 'System theme'}</option>
              <option value="light">{lang === 'fa' ? 'روشن' : 'Light'}</option>
              <option value="dark">{lang === 'fa' ? 'تیره' : 'Dark'}</option>
            </select>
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
