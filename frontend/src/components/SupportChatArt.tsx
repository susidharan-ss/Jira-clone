/** Art for the /support/ticket chat screen: the two avatars and the Support Center mascot. */

/** Portrait of Maya, the support agent. */
export function MayaAvatar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 rounded-full ${className}`} aria-hidden="true" focusable="false">
      <rect width="32" height="32" fill="#E9DFD6" />
      <path d="M6 30C4 16 6 3 16 3s12 13 10 27z" fill="#5A3421" />
      <path d="M4 32c1-7 6-8 12-8s11 1 12 8z" fill="#F4F5F7" />
      <path d="M13 19h6v6q-3 3-6 0z" fill="#D99F7E" />
      <ellipse cx="16" cy="14" rx="6.500" ry="8" fill="#EDB996" />
      <path d="M9 14C8 6 13 5 17 5.500c5 1 7 4 6 9-3-1-6-3-7-6-1 3-4 5-7 5.500z" fill="#5A3421" />
      <path d="M13 14h.1M19 14h.1" stroke="#3B2418" strokeWidth="1.800" strokeLinecap="round" />
      <path d="M13 18q3 2.500 6 0" fill="none" stroke="#A8483F" strokeWidth="1.200" strokeLinecap="round" />
    </svg>
  )
}

/** Face of the Zenwork Assistant bot. */
export function BotAvatar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 rounded-full ${className}`} aria-hidden="true" focusable="false">
      <rect width="32" height="32" fill="#E6F0FE" />
      <path d="M5 19C3 8 9 4 16 4s13 4 11 15c-1 7-5 9-11 9S6 26 5 19z" fill="#0B55D4" />
      <rect x="7" y="11" width="18" height="11" rx="5.500" fill="#061B4F" />
      <g fill="#fff">
        <circle cx="12" cy="16" r="2.500" />
        <circle cx="20" cy="16" r="2.500" />
      </g>
      <path d="M4 14v7M28 14v7" stroke="#082A6B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/** The mascot with a headset, a letter, envelopes, plants and a speech bubble. */
export function SupportCenterMascot({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 150 134" className={className} aria-hidden="true" focusable="false">
      <ellipse cx="72" cy="124" rx="66" ry="7" fill="#E2EDFE" />

      {/* Envelopes */}
      <g fill="#A9C6F8">
        <rect x="2" y="42" width="23" height="16" rx="2" transform="rotate(-12 13 50)" />
        <rect x="125" y="50" width="22" height="16" rx="2" transform="rotate(14 136 58)" />
      </g>
      <path d="M3 44l12 8 8-12M126 50l9 10 13-6" fill="none" stroke="#E3EEFE" strokeWidth="2" />

      {/* Plants */}
      <g fill="#8FB6F8">
        <path d="M20 107C8 101 6 88 10 79c10 7 13 17 10 28zM22 107c-1-13 5-22 13-25 2 11-3 21-13 25z" />
        <path d="M119 118c-3-15 3-27 13-33 4 13-2 27-13 33zM121 120c2-10 10-16 20-15-3 9-11 15-20 15z" />
      </g>
      <path d="M10 107h24l-4 18H14z" fill="#A9C6F8" />

      {/* Speech bubble and burst lines */}
      <path d="M98 3h29q4 0 4 4v18q0 4-4 4h-16l-10 8 2-8h-5q-4 0-4-4V7q0-4 4-4z" fill="#0552CC" />
      <path d="M104 16h.1M112 16h.1M120 16h.1" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M25 9l6 11M19 24l10 6M41 8l1 9" stroke="#5C93EE" strokeWidth="2.500" strokeLinecap="round" />

      {/* Body, legs and thumbs-up arm */}
      <path
        d="M47 126l3-33c-10 2-17-5-13-16l9-16c-3-24 8-39 27-39s31 14 30 36v9c8-1 10-9 13-14l-1-11q4-4 7 1v9q10 1 8 9-8 25-27 30l1 35q0 3-3 3H87q-4 0-5-4l-4-21-5 22q-1 3-4 3H50q-3 0-3-3z"
        fill="#0B55D4"
      />

      {/* Face */}
      <g fill="#fff">
        <circle cx="66" cy="48" r="6.500" />
        <circle cx="83" cy="48" r="6.500" />
      </g>
      <g fill="#061B4F">
        <circle cx="67" cy="49" r="3.300" />
        <circle cx="82" cy="49" r="3.300" />
        <path d="M67 59q8 3 15 0-1 8-7.500 8T67 59z" />
      </g>

      {/* Headset */}
      <path d="M45 52C41 29 55 17 73 17s31 12 29 34M47 58q4 13 22 12" fill="none" stroke="#082A6B" strokeWidth="3.500" strokeLinecap="round" />
      <g fill="#082A6B">
        <rect x="39" y="45" width="11" height="18" rx="5" />
        <rect x="100" y="44" width="7" height="16" rx="3.500" />
        <ellipse cx="70" cy="70" rx="6" ry="3.500" />
      </g>

      {/* Letter in hand */}
      <path d="M59 82l13-9 17 6 1 24-31 4z" fill="#D5E4FC" />
      <ellipse cx="73" cy="89" rx="8" ry="6.500" fill="#0552CC" />
      <path d="M70 89h.1M73 89h.1M76 89h.1" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="61" cy="94" rx="6" ry="8" fill="#2F6FD6" />
    </svg>
  )
}
