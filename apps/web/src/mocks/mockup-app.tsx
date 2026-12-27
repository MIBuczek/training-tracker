import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import '../i18n';
import '../i18n';
import { mockViews, type MockView } from './data/mock-data';
import { MockViews } from './views/mock-views';
import './mockups.css';

export function MockupApp() {
  const [view, setView] = useState<MockView>('login');
  const [dark, setDark] = useState(false);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return (
    <div className={`mockup ${dark ? 'mockup-dark' : ''}`}>
      <header className="mock-header">
        <div className="mock-header-inner">
          <div className="mock-brand">
            <span className="mock-brand-mark" aria-hidden="true">
              ✳
            </span>
            <div>
              <h1>{t('brand')}</h1>
              <small>{t('tagline')}</small>
            </div>
          </div>
          <div className="mock-header-actions">
            <span className="mock-pill">{t('demoBadge')}</span>
            <label className="mock-language">
              <span>{t('language')}</span>
              <select
                aria-label={t('language')}
                value={i18n.language}
                onChange={(event) => void i18n.changeLanguage(event.target.value)}
              >
                <option value="pl">Polski</option>
                <option value="en">English</option>
              </select>
            </label>
            <button className="secondary" aria-pressed={dark} onClick={() => setDark(!dark)}>
              {dark ? t('lightTheme') : t('darkTheme')}
            </button>
          </div>
        </div>
      </header>
      <main className="mock-main">
        <nav className="mock-nav" aria-label={t('navigation')}>
          {mockViews.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? '' : 'secondary'}
              aria-current={view === item.id ? 'page' : undefined}
              onClick={() => setView(item.id)}
            >
              {t(`views.${item.id}`)}
            </button>
          ))}
        </nav>
        <MockViews view={view} onNavigate={setView} />
        <footer className="mock-footer">{t('footer')}</footer>
      </main>
    </div>
  );
}
