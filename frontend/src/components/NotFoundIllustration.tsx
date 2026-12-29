/** Decorative art for the 404 page: clouds, a tilted browser-window signboard and a lost character with a map. */
export default function NotFoundIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="238 0 1224 484" className={className} aria-hidden="true" focusable="false">
      {/* Ground */}
      <ellipse cx="850" cy="443" rx="602" ry="33" fill="#E3EEFF" />

      {/* Clouds */}
      <g fill="#E1EDFF">
        <g transform="translate(300 0) scale(0.4)">
          <path d="M432 299c-37 0-62-27-62-61 0-48 50-86 110-82C490 70 565 7 660 7c85 0 155 53 188 128 82-5 152 60 152 113 0 30-20 51-55 51z" />
          <path d="M85 389c-20 0-30-12-30-24 5-30 35-53 72-53 13-42 45-69 87-69 44 0 80 27 93 74 33 3 55 26 55 51 0 14-12 21-32 21z" />
        </g>
        <path
          transform="translate(1060 40) scale(0.4)"
          d="M625 404c-25 0-35-14-35-32 2-37 32-62 72-64 13-58 58-94 113-94s100 34 118 86c52 3 97 35 97 72 0 20-15 32-40 32z"
        />
      </g>

      {/* Bush behind the cone, then the cone and pebble */}
      <g transform="translate(240 180) scale(0.4)">
        <g fill="#ADCBFD">
          <path d="M430 625C330 620 190 540 160 465c-10-40 35-50 80-25 80 40 160 120 190 185z" />
          <path d="M440 610C370 530 240 390 242 310c3-70 78-80 123-25 75 85 95 215 75 325z" />
          <path d="M430 600c-10-170 20-370 90-470 40-55 90-55 102 20 18 130-32 300-142 460z" />
          <path d="M520 620c40-170 120-310 200-340 55-15 65 40 45 100-45 120-145 210-245 240z" />
          <path d="M620 620c40-70 100-120 155-120 25 5 15 25-5 45-40 45-90 65-150 75z" opacity=".7" />
        </g>
        <path d="M335 348c50 72 75 152 93 222M538 250c-13 70-23 140-33 190M675 380c-35 40-60 75-75 105" fill="none" stroke="#8DB5FB" strokeWidth="7" strokeLinecap="round" />

        <path d="M522 378q6-8 23-8t22 8l78 264H430z" fill="#FB8C24" />
        <path d="M502 437h80l16 53-112-3zM466 542l148 3 17 55-183-5z" fill="#fff" />
        <rect x="378" y="640" width="317" height="36" rx="17" fill="#FB8C24" />

        <path d="M762 620c0-25 28-30 38-20 15 15 50 10 70 18l-12 65h-83z" fill="#A9C8FC" />
        <path d="M795 575c5-35 35-45 70-45 55 5 75 60 100 157H858l7-62c-25-20-70-10-70-50z" fill="#478EFC" />
      </g>

      {/* Small bush and pebbles */}
      <g fill="#ADCBFD">
        <path d="M1303 450c-21-20-28-55-7-73 16 13 22 43 7 73z" />
        <path d="M1305 450c5-45 30-85 60-99 9 34-15 79-60 99z" />
        <path d="M1308 450c22-35 57-54 87-50-10 28-50 50-87 50z" />
        <path d="M886 455c3-12 18-18 32-12 14-10 48-4 60 12z" />
        <ellipse cx="1048" cy="449" rx="15" ry="7" />
      </g>
      <path d="M1305 448l-6-46M1308 446l42-60" stroke="#8DB5FB" strokeWidth="3" strokeLinecap="round" />

      {/* Burst lines */}
      <path d="M773 49l25 26M818 21l6 40M871 34l-15 32" stroke="#1A73FC" strokeWidth="9" strokeLinecap="round" />

      {/* Signboard: stand, window, title bar with dots, fold */}
      <path d="M903 404l45-6 13 54-46 1z" fill="#478EFC" />
      <path d="M568 142l459-66 67 303-468 59z" fill="#F0F5FF" stroke="#A3C6FD" strokeWidth="12" strokeLinejoin="round" />
      <path d="M563 148q-2-10 9-11l450-65q11-1 12 9l5 29-468 70z" fill="#5C98FC" />
      <g fill="#fff">
        <circle cx="595" cy="156" r="7" />
        <circle cx="621" cy="152" r="7" />
        <circle cx="647" cy="148" r="7" />
      </g>
      <path d="M662 167l40-6-13 36z" fill="#BAD3FD" />

      {/* 404, drawn as shapes so it looks the same with any font */}
      <g transform="translate(540 130) scale(0.4)" fill="#021B5E">
        <path fillRule="evenodd" d="M478 222l70-11 32 188 36-5 9 61-35 5 9 64-64 9-9-64-140 21-9-58zM497 322l-46 95 65-9z" />
        <path fillRule="evenodd" d="M975 150l70-10 33 188 35-5 9 61-34 5 11 66-63 9-11-65-139 21-10-60zM999 250l-49 98 64-10z" />
        <g transform="rotate(-9 741 343)">
          <ellipse cx="741" cy="343" rx="113" ry="163" />
          <ellipse cx="741" cy="343" rx="50" ry="99" fill="#F0F5FF" />
        </g>
      </g>

      {/* Question mark */}
      <g className="motion-safe:animate-bob">
        <g transform="translate(1060 40) scale(0.4)">
          <path d="M392 103c8-29 32-41 60-41 36 0 60 20 60 50 0 46-72 56-72 108" fill="none" stroke="#005CF0" strokeWidth="36" strokeLinecap="round" />
          <circle cx="439" cy="261" r="26" fill="#005CF0" />
        </g>
      </g>

      {/* Standing character with its map, swaying from the feet */}
      <g className="origin-bottom [transform-box:fill-box] motion-safe:animate-sway">
        <g fill="#005CF0">
          <path d="M1114 256c0-56 22-97 68-97s68 41 69 97l-2 104 4 88q1 10-9 10h-32q-8 0-10-10l-14-54-14 54q-2 10-10 10h-34q-10 0-9-10l6-88z" />
          <circle cx="1115" cy="209" r="12" />
          <circle cx="1250" cy="209" r="12" />
          <circle cx="1164" cy="158" r="12" />
          <circle cx="1185" cy="158" r="11" />
        </g>
        <g fill="#fff">
          <circle cx="1163" cy="208" r="14" />
          <circle cx="1208" cy="208" r="14" />
        </g>
        <g fill="#062566">
          <circle cx="1163" cy="210" r="7" />
          <circle cx="1204" cy="210" r="7" />
        </g>
        <ellipse cx="1185" cy="236" rx="12" ry="7" fill="#0036A8" />

        {/* Map and hands */}
        <path d="M1101 249l57 16 57-17 59 14-2 103-57-13-57 16-57-16z" fill="#E1EDFF" stroke="#A3C6FD" strokeWidth="4" strokeLinejoin="round" />
        <path d="M1158 265v103M1215 248v104" stroke="#A3C6FD" strokeWidth="4" />
        <g fill="#005CF0">
          <ellipse cx="1103" cy="311" rx="14" ry="18" />
          <ellipse cx="1268" cy="312" rx="14" ry="18" />
        </g>
      </g>
    </svg>
  )
}
