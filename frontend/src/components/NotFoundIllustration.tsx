/** Decorative art for the 404 page: a tilted signboard and a lost character with a map. */
export default function NotFoundIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="190 58 472 232" className={className} aria-hidden="true" focusable="false">
      {/* Ground and clouds */}
      <ellipse cx="426" cy="270" rx="233" ry="16" fill="#E3EDFC" />
      <g fill="#DCE8FB">
        <path d="M249 108c-9-3-6-19 7-19 1-13 13-23 27-22 11 1 19 8 22 18 13-3 23 6 21 17-1 4-4 6-9 6z" />
        <path d="M609 146c-8-2-6-15 5-15 1-10 10-17 20-16 9 1 15 7 16 15 9-1 15 5 13 12-1 3-4 4-8 4z" />
      </g>

      {/* Bush and pebbles */}
      <g fill="#A9C5F3">
        <path d="M250 274c-23-3-38-23-34-47 20 3 35 24 34 47z" />
        <path d="M250 274c-18-19-21-48-2-73 18 20 19 52 2 73z" />
        <path d="M252 274c-3-21 9-37 31-40 2 22-11 39-31 40z" />
      </g>
      <path d="M250 270v-48M248 265l-22-25M253 265l19-21" stroke="#7FA6E8" strokeWidth="2" />
      <g fill="#A9C5F3">
        <path d="M612 272c-14-3-21-16-17-29 12 4 20 16 17 29z" />
        <path d="M613 272c1-18 12-32 29-34 0 18-11 32-29 34z" />
      </g>

      <g fill="#8FB1EA">
        <path d="M272 277c1-9 8-11 13-8 4-14 20-12 21-1 6-1 10 3 10 9z" />
        <path d="M422 275c1-7 8-10 14-6 5-9 18-6 18 2 8-2 12 1 13 4z" />
        <ellipse cx="500" cy="272" rx="7" ry="3.5" />
      </g>

      {/* Traffic cone */}
      <path d="M274 226q4-4 8 0l15 46h-38z" fill="#F7941D" />
      <path d="M269 242h18l3 10h-24zM263 259h30l3 9h-36z" fill="#fff" />
      <rect x="253" y="270" width="50" height="7" rx="2" fill="#E07B0A" />

      {/* Burst lines */}
      <path d="M366 82l13 14M388 66l4 22M416 72l-8 18" stroke="#5B8DE0" strokeWidth="4" strokeLinecap="round" />

      {/* Signboard */}
      <path d="M432 244l20-3 8 33h-19z" fill="#5B8DE0" />
      <path
        d="M276 137l205-35 33 133-207 27z"
        fill="#F4F7FD"
        stroke="#8FB1EA"
        strokeWidth="9"
        strokeLinejoin="round"
      />
      <path d="M317 131l23-4-7 23z" fill="#8FB1EA" />
      <text
        x="0"
        y="0"
        transform="translate(408 209) rotate(-10)"
        textAnchor="middle"
        fontSize="76"
        fontWeight="800"
        fill="#172B4D"
      >
        404
      </text>

      {/* Question mark */}
      <g className="motion-safe:animate-bob">
        <path
          d="M574 103c1-11 20-11 20 1 0 8-10 9-11 18"
          fill="none"
          stroke="#0B5CD7"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="582" cy="132" r="4.5" fill="#0B5CD7" />
      </g>

      {/* Standing character with its map, swaying from the feet */}
      <g className="origin-bottom [transform-box:fill-box] motion-safe:animate-sway">
        {/* Character */}
        <g fill="#0B5CD7">
          <path d="M543 230h43l5 42q1 5-4 5h-12q-4 0-4-4l-6-25-6 25q0 4-4 4h-12q-5 0-4-5z" />
          <path d="M535 190c-3-21 3-39 14-45-1-7 6-10 10-5 3-4 10-2 9 3 17 3 27 20 25 47l-2 45h-53z" />
          <circle cx="534" cy="166" r="5" />
          <circle cx="594" cy="166" r="5" />
        </g>
        <g fill="#fff">
          <circle cx="554" cy="166" r="6" />
          <circle cx="575" cy="166" r="6" />
        </g>
        <g fill="#172B4D">
          <circle cx="556" cy="167" r="3" />
          <circle cx="573" cy="167" r="3" />
        </g>
        <path d="M560 180q5-4 10 0" fill="none" stroke="#172B4D" strokeWidth="2" strokeLinecap="round" />

        {/* Map and hands */}
        <path d="M524 185l26 7 26-7 24 7v46l-24-6-26 7-26-7z" fill="#DCE8FB" stroke="#8FB1EA" strokeWidth="2" strokeLinejoin="round" />
        <path d="M550 192v47M576 185v47" stroke="#8FB1EA" strokeWidth="2" />
        <g fill="#0B5CD7">
          <ellipse cx="526" cy="213" rx="6" ry="8" />
          <ellipse cx="598" cy="213" rx="6" ry="8" />
        </g>
      </g>
    </svg>
  )
}
