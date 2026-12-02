import { BarChart3, EyeOff, GitCompare, Sparkles, Table } from 'lucide-react';
import { label } from '../lib/i18n';
import { useDataStore } from '../store/useDataStore';
import { CleanPipelinePage } from './CleanPipelinePage';
import { DiffPage } from './DiffPage';
import { PrivacyPiiPage } from './PrivacyPiiPage';
import { VisualizePage } from './VisualizePage';
import { WorkspacePage } from './WorkspacePage';

interface Props {
  tab: string;
  onNavigate: (tab: string) => void;
}

export function AppShell({ tab, onNavigate }: Props) {
  const { lang, isDemoData, clearDataset } = useDataStore();

  const items = [
    { id: 'workspace', label: label(lang, 'navWorkspace'), icon: Table },
    { id: 'clean', label: label(lang, 'navClean'), icon: Sparkles },
    { id: 'pii', label: label(lang, 'navPii'), icon: EyeOff },
    { id: 'diff', label: label(lang, 'navDiff'), icon: GitCompare },
    { id: 'charts', label: label(lang, 'navCharts'), icon: BarChart3 },
  ];

  return (
    <div className="app-layout">
      <nav className="sidebar" aria-label={lang === 'fa' ? 'بخش‌های برنامه' : 'App sections'}>
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <button key={it.id} className={`nav-item ${tab === it.id ? 'active' : ''}`} aria-current={tab === it.id ? 'page' : undefined} onClick={() => onNavigate(it.id)}>
              <Icon size={17} />
              <span>{it.label}</span>
            </button>
          );
        })}
      </nav>
      <main className="app-main">
        {isDemoData && (
          <div className="demo-bar">
            <span>{lang === 'fa' ? 'داده نمایشی کثیف بارگذاری شده است (شامل تکراری، ي/ك عربی و PII آزمایشی).' : 'Demo dirty dataset active.'}</span>
            <button className="btn sm" onClick={clearDataset}>{lang === 'fa' ? 'پاک کردن' : 'Clear'}</button>
          </div>
        )}
        {tab === 'workspace' && <WorkspacePage />}
        {tab === 'clean' && <CleanPipelinePage />}
        {tab === 'pii' && <PrivacyPiiPage />}
        {tab === 'diff' && <DiffPage />}
        {tab === 'charts' && <VisualizePage />}
      </main>
    </div>
  );
}
