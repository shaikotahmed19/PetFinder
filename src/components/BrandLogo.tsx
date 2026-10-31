export default function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={compact ? "pawnotice-logo compact" : "pawnotice-logo"}
      aria-label="PawNotice"
    >
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path
          d="M16 6h32a8 8 0 0 1 8 8v29L42 58H16a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8Z"
          className="notice-paper"
        />
        <path d="M42 58V47a4 4 0 0 1 4-4h10L42 58Z" className="notice-fold" />
        <g className="notice-paw">
          <ellipse
            cx="21"
            cy="27"
            rx="4.5"
            ry="6"
            transform="rotate(-27 21 27)"
          />
          <ellipse
            cx="29"
            cy="20"
            rx="4.5"
            ry="6"
            transform="rotate(-8 29 20)"
          />
          <ellipse
            cx="40"
            cy="21"
            rx="4.5"
            ry="6"
            transform="rotate(15 40 21)"
          />
          <ellipse
            cx="47"
            cy="29"
            rx="4"
            ry="5.5"
            transform="rotate(28 47 29)"
          />
          <path d="M23 43c0-4 6-13 11-13s12 9 12 13c0 7-8 4-12 4s-11 3-11-4Z" />
        </g>
        <circle cx="54" cy="10" r="6" fill="#d9ac69" />
      </svg>
      <span className="pawnotice-wordmark">
        <strong>Paw</strong>
        <span>Notice</span>
      </span>
    </span>
  );
}
