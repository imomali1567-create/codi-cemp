import { useState } from 'react';
import { LANGUAGES } from '../data/translations';

export default function Header({
  t,
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  activePage,
  onNavigate,
  favoritesCount,
  onOpenFavorites,
  isAuthenticated,
  viewMode,
  onToggleAdminMode,
  onOpenLogin,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { key: 'home', label: t.nav.home },
    { key: 'courses', label: t.nav.courses },
    { key: 'coinshop', label: t.nav.coinshop },
    { key: 'about', label: t.nav.about },
    { key: 'contact', label: t.nav.contact },
  ];

  const handleNavClick = (pageKey) => {
    onNavigate(pageKey);
    setMobileMenuOpen(false);
  };

  return (
    <header className="cc-header">
      <div className="cc-container cc-header-inner">
        {/* Brand Identity */}
        <button
          type="button"
          className="cc-brand"
          onClick={() => handleNavClick('home')}
          aria-label={t.brand.name}
        >
          <span className="cc-brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect
                x="2"
                y="2"
                width="20"
                height="20"
                rx="4"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <path
                d="M9 8.5L5.5 12L9 15.5M15 8.5L18.5 12L15 15.5M13 7L11 17"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="cc-brand-text">
            <strong>{t.brand.name}</strong>
            <small>{t.brand.tagline}</small>
          </span>
        </button>

        {/* Primary Desktop Navigation (5 Landing Pages) */}
        <nav className="cc-nav" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = viewMode === 'landing' && activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`cc-nav-link ${isActive ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.key)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Header Utilities: Language, Theme, Favorites, Auth/Admin */}
        <div className="cc-header-actions">
          {/* 4-Language Switcher (UZ, RU, EN, IT) */}
          <div className="cc-lang-group" role="group" aria-label="Language switcher">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                className={`cc-lang-btn ${lang === item.code ? 'is-active' : ''}`}
                onClick={() => onChangeLang(item.code)}
                title={item.name}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Darkmode / Lightmode Toggle */}
          <button
            type="button"
            className="cc-icon-btn"
            onClick={onToggleTheme}
            title={theme === 'dark' ? t.theme.light : t.theme.dark}
            aria-label={t.theme.toggleLabel}
          >
            {theme === 'dark' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M12 2V4M12 20V22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M2 12H4M20 12H22M4.93 19.07L6.34 17.66M17.66 6.34L19.07 4.93"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M21 12.79A9 9 0 1 1 11.21 3A7 7 0 0 0 21 12.79Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>

          {/* Favorites (Izbranniy) Drawer Trigger */}
          <button
            type="button"
            className="cc-icon-btn cc-fav-trigger"
            onClick={onOpenFavorites}
            title={t.nav.favorites}
            aria-label={t.nav.favorites}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 21s-7-4.35-9.5-8.5C.6 9.35 2.2 5 6.2 5c2.25 0 4.05 1.15 5.8 3.1C13.75 6.15 15.55 5 17.8 5c4 0 5.6 4.35 3.7 7.5C19 16.65 12 21 12 21Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            {favoritesCount > 0 && <span className="cc-badge-count">{favoritesCount}</span>}
          </button>

          {/* Login / Admin Panel Controls */}
          {isAuthenticated ? (
            <div className="cc-auth-pills">
              <button
                type="button"
                className={`cc-btn cc-btn-sm ${
                  viewMode === 'admin' ? 'cc-btn-outline' : 'cc-btn-primary'
                }`}
                onClick={onToggleAdminMode}
              >
                {viewMode === 'admin' ? t.nav.backToSite : t.nav.admin}
              </button>
              <button
                type="button"
                className="cc-btn cc-btn-sm cc-btn-ghost"
                onClick={onLogout}
              >
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="cc-btn cc-btn-sm cc-btn-primary"
              onClick={onOpenLogin}
            >
              {t.nav.login}
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="cc-icon-btn cc-mobile-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {mobileMenuOpen ? (
                <path
                  d="M6 6L18 18M6 18L18 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7H20M4 12H20M4 17H20"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="cc-mobile-drawer">
          <div className="cc-container cc-mobile-drawer-inner">
            <div className="cc-mobile-links">
              {navItems.map((item) => {
                const isActive = viewMode === 'landing' && activePage === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    className={`cc-mobile-link ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleNavClick(item.key)}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="cc-mobile-meta">
              <div className="cc-lang-group-mobile">
                {LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    className={`cc-lang-btn ${lang === item.code ? 'is-active' : ''}`}
                    onClick={() => onChangeLang(item.code)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              {isAuthenticated ? (
                <div className="cc-mobile-auth-row">
                  <button
                    type="button"
                    className="cc-btn cc-btn-primary cc-btn-sm"
                    onClick={() => {
                      onToggleAdminMode();
                      setMobileMenuOpen(false);
                    }}
                  >
                    {viewMode === 'admin' ? t.nav.backToSite : t.nav.admin}
                  </button>
                  <button
                    type="button"
                    className="cc-btn cc-btn-outline cc-btn-sm"
                    onClick={() => {
                      onLogout();
                      setMobileMenuOpen(false);
                    }}
                  >
                    {t.nav.logout}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="cc-btn cc-btn-primary cc-btn-sm"
                  onClick={() => {
                    onOpenLogin();
                    setMobileMenuOpen(false);
                  }}
                >
                  {t.nav.login}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
