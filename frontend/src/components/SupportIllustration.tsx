/** Art for the /support page: a mascot with a headset beside a "Contact Support" screen and a desk. */
export default function SupportIllustration({ className }: { className?: string }) {
  return (
    // The viewBox uses the pixel coordinates of the design.
    <svg viewBox="412 38 798 318" className={className} role="img" aria-label="Contact Support" focusable="false">
      {/* Floor */}
      <ellipse cx="810" cy="334" rx="397" ry="21" fill="#E2EDFE" />

      {/* Clouds */}
      <g fill="#E3EEFE">
        <path d="M467 141c-9 0-7-18 10-18 2-14 14-23 27-22 11 1 19 7 22 17 13-2 25 6 25 14 0 6-5 9-12 9z" />
        <path d="M556 114c-15-3-12-32 14-32 3-27 24-43 49-43 22 0 39 12 46 32 20-3 38 8 40 22 2 13-7 21-20 21z" />
        <path d="M1117 171c-16 0-16-27 7-28 1-15 14-23 28-21 7 2 13 8 14 16 21-4 44 8 44 23 0 7-5 10-12 10z" />
      </g>

      {/* Leaves and potted plant */}
      <g fill="#ADCBFB">
        <path d="M500 328c-25 2-52-18-57-50 22 3 48 22 57 50z" />
        <path d="M505 318c-28-14-48-59-38-95 25 13 48 56 38 95z" />
        <path d="M1103 336c-12-18-13-42-2-56 13 14 14 36 2 56z" />
        <path d="M1108 336c-2-29 17-56 42-64 2 28-15 55-42 64z" />
        <path d="M1110 336c11-22 37-34 61-28-12 21-35 32-61 28z" />
      </g>
      <g fill="#5C93EE">
        <path d="M513 309c-3-24 1-44 10-58" fill="none" stroke="#5C93EE" strokeWidth="3" />
        <ellipse cx="522" cy="262" rx="8" ry="14" transform="rotate(25 522 262)" />
        <ellipse cx="503" cy="280" rx="7" ry="13" transform="rotate(-40 503 280)" />
        <ellipse cx="525" cy="291" rx="7" ry="13" transform="rotate(55 525 291)" />
        <path d="M494 306h40v9h-3l-4 23h-26l-4-23h-3z" />
      </g>

      {/* Monitor */}
      <path d="M786 298h56l6 29h-68z" fill="#A9C6F8" />
      <rect x="758" y="326" width="114" height="11" rx="5" fill="#A9C6F8" />
      <rect x="669" y="94" width="276" height="204" rx="11" fill="#FDFEFF" stroke="#A9C6F8" strokeWidth="4" />
      <path d="M669 123v-19q0-10 11-10h254q11 0 11 10v19z" fill="#8FB6F8" />
      <g fill="#fff">
        <circle cx="689" cy="111" r="5" />
        <circle cx="703" cy="111" r="5" />
        <circle cx="717" cy="111" r="5" />
      </g>
      <path d="M669 268h276v20q0 10-11 10H680q-11 0-11-10z" fill="#C7DAFA" />
      <circle cx="815" cy="283" r="7" fill="#8FB6F8" />
      <g fill="#061B4F" fontSize="43" fontWeight="800">
        <text x="731" y="186" textLength="167" lengthAdjust="spacingAndGlyphs">Contact</text>
        <text x="731" y="233" textLength="167" lengthAdjust="spacingAndGlyphs">Support</text>
      </g>

      {/* Lamp pole, desk, books and small screen */}
      <rect x="955" y="205" width="7" height="63" fill="#B7D0FA" />
      <rect x="929" y="274" width="145" height="66" fill="#C3D8FB" />
      <rect x="1040" y="274" width="34" height="66" fill="#A9C6F8" />
      <rect x="922" y="266" width="158" height="9" rx="2" fill="#8FB6F8" />
      <rect x="933" y="248" width="42" height="6" rx="2" fill="#1D4E9E" />
      <rect x="936" y="254" width="42" height="6" rx="2" fill="#A9C6F8" />
      <rect x="933" y="260" width="45" height="6" rx="2" fill="#2F6FD6" />
      <path d="M1009 252h16l5 14h-26z" fill="#8FB6F8" />
      <rect x="987" y="216" width="61" height="42" rx="4" fill="#8FB6F8" />

      {/* Message bubbles */}
      <g>
        <path d="M845 60h47q6 0 6 6v32q0 6-6 6h-4l1 10-13-10h-31q-6 0-6-6V66q0-6 6-6z" fill="#C9DCFB" />
        <path d="M849 73h38M849 82h38M849 91h25" stroke="#6C9EF0" strokeWidth="4" strokeLinecap="round" />

        <path d="M924 73h43q8 0 8 8v43q0 8-8 8h-27l-13 11 1-11h-4q-8 0-8-8V81q0-8 8-8z" fill="#0552CC" />
        <path d="M931 107v-6a15 15 0 0 1 30 0v7q0 11-14 12" fill="none" stroke="#fff" strokeWidth="4" />
        <rect x="928" y="101" width="7" height="13" rx="3" fill="#fff" />
        <rect x="957" y="101" width="7" height="13" rx="3" fill="#fff" />
        <rect x="941" y="117" width="9" height="6" rx="3" fill="#fff" />

        <path d="M1005 103h38q8 0 8 8v36q0 8-8 8h-24l-13 9 2-10q-11-1-11-9v-34q0-8 8-8z" fill="#D5E4FC" />
        <path d="M1014 116l6-2 5 10-4 4q4 8 12 12l4-4 9 6-3 6q-4 4-12 1-14-7-19-21-2-8 2-12z" fill="#0552CC" />
        <path d="M1027 122q6 1 7 8M1028 113q14 2 15 16" fill="none" stroke="#0552CC" strokeWidth="3" strokeLinecap="round" />

        <path d="M938 158h43q8 0 8 8v35q0 8-8 8h-24l-13 10 2-10h-8q-8 0-8-8v-35q0-8 8-8z" fill="#5C93EE" />
        <rect x="941" y="171" width="37" height="26" rx="4" fill="#fff" />
        <path d="M943 174l16 13 17-13" fill="none" stroke="#5C93EE" strokeWidth="3" />

        <rect x="1059" y="199" width="39" height="27" rx="3" fill="#C9DCFB" />
        <path d="M1061 202l18 13 17-13M1061 224l13-13M1096 224l-13-13" fill="none" stroke="#8FB6F8" strokeWidth="2" />
      </g>

      {/* Burst lines */}
      <path
        d="M1048 78l-3 13M1066 85l-10 10M1074 104l-13 3M541 148l12 17M537 173l13 5M557 146l3 9"
        stroke="#5C93EE"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Mascot: body, legs and waving arm */}
      <g fill="#0B55D4">
        <path d="M573 339l5-62c-14 4-23-6-22-22 1-18 9-30 21-38-6-32 6-52 33-52 28 0 43 22 43 55v12c14-3 19-21 27-22 3-9 13-13 15-5 6 4 2 12-3 16-7 20-19 35-41 39l1 74q0 5-5 5h-18q-6 0-7-6l-6-32-7 32q-1 6-7 6h-24q-6 0-5-5z" />
      </g>
      {/* Face */}
      <g fill="#fff">
        <circle cx="601" cy="197" r="10" />
        <circle cx="626" cy="197" r="10" />
      </g>
      <g fill="#061B4F">
        <circle cx="603" cy="198" r="5" />
        <circle cx="624" cy="198" r="5" />
        <path d="M601 213q11 5 23 0-2 14-12 14t-11-14z" />
      </g>
      <path d="M606 222q6-4 12 0-6 5-12 0z" fill="#FF8FA3" />
      {/* Headset */}
      <path d="M566 204c-4-30 16-49 43-49s45 18 43 46M569 214q6 20 32 19" fill="none" stroke="#082A6B" strokeWidth="5" strokeLinecap="round" />
      <rect x="558" y="194" width="16" height="27" rx="8" fill="#082A6B" />
      <rect x="646" y="192" width="10" height="23" rx="5" fill="#082A6B" />
      <ellipse cx="603" cy="233" rx="8" ry="5" fill="#082A6B" />
      {/* Letter in hand */}
      <path d="M588 253l21-13 24 9 3 36-46 6z" fill="#D5E4FC" />
      <ellipse cx="608" cy="265" rx="12" ry="10" fill="#0B55D4" />
      <ellipse cx="618" cy="273" rx="9" ry="7" fill="#8FB6F8" />
      <path d="M602 265h.1M608 265h.1M614 265h.1" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="591" cy="270" rx="9" ry="12" fill="#0B55D4" />

      {/* Typing bubble */}
      <path d="M664 136h41q8 0 8 8v21q0 8-8 8h-25l-14 10 3-10h-5q-8 0-8-8v-21q0-8 8-8z" fill="#0552CC" />
      <g fill="#fff">
        <circle cx="671" cy="155" r="4" />
        <circle cx="684" cy="155" r="4" />
        <circle cx="697" cy="155" r="4" />
      </g>
    </svg>
  )
}
