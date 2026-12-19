const wrap =
  "pointer-events-none absolute bottom-0 z-0 hidden md:block"

export function LeftIllustration() {
  return (
    <svg
      viewBox="0 0 360 280"
      className={`${wrap} left-0 w-[360px]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="llBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0C66E4" />
          <stop offset="1" stopColor="#579DFF" />
        </linearGradient>
        <linearGradient id="llTeal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#00B8D9" />
          <stop offset="1" stopColor="#79E2F2" />
        </linearGradient>
      </defs>
      <path d="M0 120 160 170 160 280 0 280Z" fill="url(#llBlue)" />
      <path d="M30 245 190 215 355 250 355 280 30 280Z" fill="url(#llTeal)" />
      <rect x="0" y="20" width="60" height="110" fill="#0C66E4" opacity=".85" />
      <g fill="none" stroke="#79E2F2" strokeWidth="2">
        <path d="M20 50h80M20 70h80M20 90h80M40 40v70M70 40v70" />
      </g>
      <rect x="120" y="140" width="120" height="80" rx="4" fill="#fff" opacity=".9" />
      <g fill="#B3D4FF">
        <rect x="132" y="154" width="70" height="5" />
        <rect x="132" y="168" width="90" height="5" />
        <rect x="132" y="182" width="60" height="5" />
      </g>
      <g fill="#FFAB00">
        <circle cx="40" cy="118" r="7" />
        <rect x="34" y="126" width="12" height="30" rx="4" />
        <circle cx="90" cy="108" r="7" />
        <rect x="84" y="116" width="12" height="32" rx="4" />
      </g>
      <circle cx="115" cy="200" r="6" fill="#0747A6" />
      <rect x="109" y="207" width="12" height="28" rx="4" fill="#0C66E4" />
    </svg>
  )
}

export function RightIllustration() {
  return (
    <svg
      viewBox="0 0 360 300"
      className={`${wrap} right-0 w-[360px]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rrBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0C66E4" />
          <stop offset="1" stopColor="#579DFF" />
        </linearGradient>
      </defs>
      <path d="M360 190 200 235 200 300 360 300Z" fill="url(#rrBlue)" />
      <path d="M0 262 160 240 360 275 360 300 0 300Z" fill="#79E2F2" />
      <rect x="120" y="120" width="110" height="140" rx="4" fill="#F4F5F7" />
      <path d="M140 220 165 190 185 215 200 200 215 225Z" fill="#344563" />
      <circle cx="160" cy="165" r="8" fill="#FFAB00" />
      <g stroke="#B3D4FF" strokeWidth="2">
        <path d="M150 30h150M170 45h150M160 60h160M180 75h140" />
      </g>
      <circle cx="285" cy="95" r="38" fill="none" stroke="#0C66E4" strokeWidth="12" />
      <rect x="270" y="85" width="30" height="14" rx="3" fill="#FFAB00" />
      <path d="M312 122 335 150" stroke="#0C66E4" strokeWidth="14" strokeLinecap="round" />
      <path d="M95 100 130 190" stroke="#FFAB00" strokeWidth="14" strokeLinecap="round" />
      <circle cx="110" cy="225" r="6" fill="#00B8D9" />
      <rect x="104" y="232" width="12" height="28" rx="4" fill="#00B8D9" />
      <circle cx="170" cy="240" r="6" fill="#0747A6" />
      <rect x="164" y="247" width="12" height="25" rx="4" fill="#0C66E4" />
    </svg>
  )
}
