import { useState } from 'react';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ t, onNavigate, onShowToast, onOpenLogin, isAuthenticated, onOpenAdmin }) {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setEmail('');
    onShowToast(t.footer.newsletterOk);
  };

  return (
    <footer className="cc-footer">
      <div className="cc-container">
        <div className="cc-footer-grid">
          {/* Column 1: Academy Info */}
          <div className="cc-footer-brand-col">
            <div className="cc-brand cc-footer-brand">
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
            </div>
            <p className="cc-footer-desc">{t.footer.description}</p>
            <div className="cc-footer-contact-chips">
              <span>+998 71 200 44 00</span>
              <span>hello@codicemp.uz</span>
            </div>
          </div>

          {/* Column 2: 5 Landing Pages */}
          <div className="cc-footer-col">
            <h4 className="cc-footer-heading">{t.footer.navTitle}</h4>
            <ul className="cc-footer-list">
              <li>
                <button type="button" onClick={() => onNavigate('home')}>
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('courses')}>
                  {t.nav.courses}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('coinshop')}>
                  {t.nav.coinshop}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')}>
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')}>
                  {t.nav.contact}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Core IT Tracks */}
          <div className="cc-footer-col">
            <h4 className="cc-footer-heading">{t.footer.coursesTitle}</h4>
            <ul className="cc-footer-list">
              <li>
                <button type="button" onClick={() => onNavigate('courses')}>
                  Frontend Architecture
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('courses')}>
                  Backend Engineering
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('courses')}>
                  Python & Applied AI
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('courses')}>
                  Flutter Mobile
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('courses')}>
                  UI/UX Product Design
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: GitHub, Vercel & Newsletter */}
          <div className="cc-footer-col">
            <h4 className="cc-footer-heading">{t.footer.deployTitle}</h4>
            <div className="cc-deploy-badges">
              <a
                href="https://github.com/imomali1567-create/codi-cemp"
                target="_blank"
                rel="noreferrer"
                className="cc-deploy-link"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
                <span>{t.footer.githubLabel}</span>
              </a>
              <a
                href="https://vercel.com"
                target="_blank"
                rel="noreferrer"
                className="cc-deploy-link"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 3L22 20H2L12 3Z" />
                </svg>
                <span>{t.footer.vercelLabel}</span>
              </a>
            </div>

            <div className="cc-footer-newsletter">
              <p className="cc-footer-mini-title">{t.footer.newsletterTitle}</p>
              <form className="cc-newsletter-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.footer.newsletterPlaceholder}
                  required
                />
                <button type="submit" className="cc-btn cc-btn-primary cc-btn-sm">
                  {t.footer.newsletterBtn}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="cc-footer-bottom">
          <p>
            © {CURRENT_YEAR} {t.brand.name}. {t.footer.rights}
          </p>
          <div className="cc-footer-bottom-actions">
            <button
              type="button"
              className="cc-link-subtle"
              onClick={isAuthenticated ? onOpenAdmin : onOpenLogin}
            >
              {t.nav.admin}
            </button>
            <span className="cc-dot-sep">·</span>
            <span className="cc-mono-tag">React 19 · Vite · Zero-Gradient UI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
