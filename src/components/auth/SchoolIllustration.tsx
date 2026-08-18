// Original illustration built with plain SVG shapes — a classroom scene
// with a chalkboard, a teacher figure, a student desk, and a book/graduation
// motif, in the app's purple/sky-blue palette.
export default function SchoolIllustration() {
  return (
    <svg viewBox="0 0 560 520" className="school-illustration" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Teacher at a chalkboard with a student desk and books">
      <defs>
        <linearGradient id="skyBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8467FF" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id="boardGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1F2459" />
          <stop offset="100%" stopColor="#10133A" />
        </linearGradient>
      </defs>

      {/* Soft background blob */}
      <circle cx="420" cy="120" r="140" fill="url(#skyBg)" opacity="0.15" />
      <circle cx="120" cy="420" r="110" fill="url(#skyBg)" opacity="0.12" />

      {/* Chalkboard */}
      <rect x="60" y="60" width="260" height="170" rx="14" fill="url(#boardGrad)" />
      <rect x="60" y="60" width="260" height="170" rx="14" fill="none" stroke="#5FD0FA" strokeWidth="3" opacity="0.4" />
      {/* Chalk writing */}
      <path d="M90 110 h120" stroke="#E4F6FF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
      <path d="M90 135 h170" stroke="#E4F6FF" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      <path d="M90 160 h90" stroke="#5FD0FA" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
      <circle cx="255" cy="185" r="16" fill="none" stroke="#FFD166" strokeWidth="3" />
      <path d="M248 185 l5 5 10 -12" stroke="#FFD166" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      {/* Teacher figure */}
      <circle cx="120" cy="290" r="26" fill="#FFD9B3" />
      <path d="M84 380 C84 335 156 335 156 380 L156 400 L84 400 Z" fill="#6E4BF0" />
      <rect x="100" y="270" width="40" height="14" rx="7" fill="#10133A" />

      {/* Pointer stick */}
      <line x1="150" y1="330" x2="205" y2="255" stroke="#10133A" strokeWidth="4" strokeLinecap="round" />

      {/* Student desk + student */}
      <rect x="330" y="360" width="160" height="14" rx="4" fill="#1F2459" />
      <rect x="345" y="374" width="10" height="60" fill="#1F2459" />
      <rect x="465" y="374" width="10" height="60" fill="#1F2459" />

      <circle cx="410" cy="300" r="24" fill="#FFE0C2" />
      <path d="M378 380 C378 340 442 340 442 380 L442 400 L378 400 Z" fill="#38BDF8" />
      <rect x="393" y="282" width="34" height="12" rx="6" fill="#10133A" />

      {/* Open book on desk */}
      <path d="M355 358 L405 348 L455 358 L455 368 L405 358 L355 368 Z" fill="#FFFFFF" stroke="#8467FF" strokeWidth="2" />

      {/* Floating graduation cap */}
      <g transform="translate(470 90)">
        <polygon points="0,10 40,0 80,10 40,20" fill="#10133A" />
        <rect x="34" y="10" width="12" height="14" fill="#10133A" />
        <line x1="70" y1="12" x2="78" y2="34" stroke="#FFD166" strokeWidth="3" strokeLinecap="round" />
        <circle cx="78" cy="38" r="4" fill="#FFD166" />
      </g>

      {/* Floating pencil */}
      <g transform="translate(20 40) rotate(-20)">
        <rect x="0" y="0" width="70" height="14" rx="4" fill="#FFD166" />
        <polygon points="70,0 90,7 70,14" fill="#FFB347" />
        <rect x="0" y="0" width="12" height="14" rx="4" fill="#8467FF" />
      </g>

      {/* Ground line / stage */}
      <path d="M0,430 C160,410 400,410 560,430 L560,520 L0,520 Z" fill="#E0F6FF" opacity="0.5" />
    </svg>
  );
}



