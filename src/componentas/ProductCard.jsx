export default function ProductCard({
  item,
  variant = 'course',
  lang,
  t,
  isFavorite,
  onToggleFavorite,
  onInspect,
  onPrimaryAction,
  formatCurrency,
}) {
  const title = item.title?.[lang] || item.title?.uz || item.name;
  const description = item.description?.[lang] || item.description?.uz || '';
  const isCourse = variant === 'course';
  const outOfStock = !isCourse && item.stock <= 0;

  return (
    <article className={`cc-card ${isCourse ? 'cc-card-course' : 'cc-card-coin'}`}>
      {/* Architectural Header Strip (Solid Surface, Zero Gradients) */}
      <div className="cc-card-top">
        <div className="cc-card-badges">
          <span className={`cc-pill ${isCourse ? 'cc-pill-accent' : 'cc-pill-coin'}`}>
            {isCourse ? t.card.courseBadge : t.card.coinBadge}
          </span>
          <span className="cc-code-tag">{item.code}</span>
        </div>

        <button
          type="button"
          className={`cc-fav-btn ${isFavorite ? 'is-favorited' : ''}`}
          onClick={() => onToggleFavorite(item.id)}
          title={isFavorite ? t.card.removeFav : t.card.addFav}
          aria-label={isFavorite ? t.card.removeFav : t.card.addFav}
          aria-pressed={isFavorite}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={isFavorite ? 'currentColor' : 'none'}
            aria-hidden="true"
          >
            <path
              d="M12 21s-7-4.35-9.5-8.5C.6 9.35 2.2 5 6.2 5c2.25 0 4.05 1.15 5.8 3.1C13.75 6.15 15.55 5 17.8 5c4 0 5.6 4.35 3.7 7.5C19 16.65 12 21 12 21Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Geometric Visual Schematic Block */}
      <div className="cc-card-visual">
        <div className="cc-card-visual-grid">
          <span className="cc-card-category">{item.category}</span>
          <span className="cc-card-tech">{item.accentTag}</span>
        </div>
        <div className="cc-card-glyph" aria-hidden="true">
          {isCourse ? (
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
              <path
                d="M8 9L4 12L8 15M16 9L20 12L16 15M13.5 6L10.5 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M14.5 9.5C13.8 8.8 12.9 8.5 12 8.5C10.1 8.5 8.8 9.9 8.8 12C8.8 14.1 10.1 15.5 12 15.5C12.9 15.5 13.8 15.2 14.5 14.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="cc-card-body">
        <h3 className="cc-card-title">{title}</h3>
        <p className="cc-card-desc">{description}</p>

        {/* Structured Metadata Table */}
        <dl className="cc-card-meta">
          {isCourse ? (
            <>
              <div>
                <dt>{t.card.duration}</dt>
                <dd>{item.duration}</dd>
              </div>
              <div>
                <dt>{t.card.level}</dt>
                <dd>{item.level}</dd>
              </div>
              <div>
                <dt>{t.card.mentor}</dt>
                <dd>{item.mentor}</dd>
              </div>
            </>
          ) : (
            <>
              <div>
                <dt>{t.card.stock}</dt>
                <dd>
                  {item.stock > 0 ? `${item.stock} ${t.card.inStock}` : t.coinshopPage.outOfStock}
                </dd>
              </div>
              <div>
                <dt>{t.admin.cols.category}</dt>
                <dd>{item.category}</dd>
              </div>
            </>
          )}
        </dl>
      </div>

      {/* Card Footer: Price / Coins + Actions */}
      <div className="cc-card-footer">
        <div className="cc-card-price">
          {isCourse ? (
            <>
              <strong>{formatCurrency(item.price)}</strong>
              <span>{t.card.perMonth}</span>
            </>
          ) : (
            <>
              <strong className="cc-coin-amount">
                {item.coins.toLocaleString()} {t.card.coinsUnit}
              </strong>
            </>
          )}
        </div>

        <div className="cc-card-actions">
          <button
            type="button"
            className="cc-btn cc-btn-outline cc-btn-sm"
            onClick={() => onInspect(item, variant)}
          >
            {t.card.details}
          </button>
          <button
            type="button"
            className="cc-btn cc-btn-primary cc-btn-sm"
            disabled={outOfStock}
            onClick={() => onPrimaryAction(item, variant)}
          >
            {isCourse ? t.card.enroll : t.card.redeem}
          </button>
        </div>
      </div>
    </article>
  );
}
