const WAVE_LINES = Array.from({ length: 12 }, (_, index) => index);

const starPath = (x, y, s) => [
  `M ${x} ${y - s}`,
  `C ${x + s * 0.16} ${y - s * 0.24} ${x + s * 0.24} ${y - s * 0.16} ${x + s} ${y}`,
  `C ${x + s * 0.24} ${y + s * 0.16} ${x + s * 0.16} ${y + s * 0.24} ${x} ${y + s}`,
  `C ${x - s * 0.16} ${y + s * 0.24} ${x - s * 0.24} ${y + s * 0.16} ${x - s} ${y}`,
  `C ${x - s * 0.24} ${y - s * 0.16} ${x - s * 0.16} ${y - s * 0.24} ${x} ${y - s} Z`,
].join(" ");

export function WaveContours({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 380 360"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="currentColor" strokeWidth="1.05" vectorEffect="non-scaling-stroke">
        {WAVE_LINES.map((index) => (
          <path
            key={index}
            d={[
              `M ${24 + index * 10} -20`,
              `C ${128 + index * 10} ${72 + index * 4} ${304 + index * 2} ${32 + index * 17} ${404} ${100 + index * 21}`,
            ].join(" ")}
          />
        ))}
      </g>
    </svg>
  );
}

const SCALLOPS = [0, 1, 2, 3, 4, 5];

export function FoodCartArt({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 300 340"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={starPath(78, 38, 6)} />
        <path d={starPath(250, 68, 5)} />
        <path d={starPath(62, 132, 4.5)} />
        <path d={starPath(120, 90, 3.5)} />
        <circle cx="44" cy="92" r="1.5" />
        <circle cx="96" cy="64" r="1.5" />
        <circle cx="270" cy="118" r="1.5" />
        <circle cx="82" cy="206" r="7" />

        <g transform="translate(198 2) rotate(-8 24 24)">
          <path d="M15 34c-5.6-.2-9.8-4.2-9.8-9.4 0-4.2 2.7-7.8 6.5-9 .6-5 5-8.8 10.3-8.8 5.2 0 9.6 3.7 10.3 8.6 4 1.1 6.8 4.7 6.8 9.1 0 5.3-4.2 9.4-9.8 9.5" />
          <path d="M15 34h18v9H15Z" />
          <path d="M20 37v4M28 37v4" />
        </g>

        <g transform="translate(42 108) rotate(20)">
          <path d="M2 2v13c0 4 2.5 7 6 7s6-3 6-7V2" />
          <path d="M6 2v12M10 2v12" />
          <path d="M8 22v25" />
        </g>

        <g transform="translate(36 174) rotate(-20)">
          <ellipse cx="8" cy="9" rx="6.5" ry="9" />
          <path d="M8 18v28" />
        </g>

        <path d="M111 113C161 96 232 89 296 94" />
        <path d="M111 113 104 160" />
        <path d="M296 94 306 160" />
        <path
          d={[
            "M306 160",
            ...SCALLOPS.map(() => "q -16.8 20 -33.5 0"),
            "L 104 160 Z",
          ].join(" ")}
        />
        <path d="M272.5 103 270 156M239 100 237.5 156M205.5 99 204.5 156M172 101 171.5 156M138.5 106 138 156" />

        <path d="M116 168V194M289 160V194" />

        <path d="M124 194H306" />
        <path d="M120 202H306V314H134C126 314 120 308 120 300Z" />
        <path d="M146 232H306M146 262H306" />
        <path d="M146 284h26M146 298h26" />

        <path d="M176 194c0-13 8-22 20-22s20 9 20 22" />
        <path d="M170 194h52" />
        <circle cx="196" cy="169" r="2.6" />
        <path d="M250 176h32c-1 9-7 15-16 15s-15-6-16-15Z" />
        <path d="M259 168c-2.2-3 1.4-4.5 0-7.8M270 167c-2.2-3 1.4-4.5 0-7.8" />

        <path d="M84 196H104C110 196 115 200 118 204" />
        <circle cx="82" cy="196" r="4" />

        <circle cx="263" cy="298" r="34" />
        <circle cx="263" cy="298" r="25" />
        <circle cx="263" cy="298" r="4" />
        <path d="M263 273v21M263 302v21M238 298h21M267 298h21M245 280l15 15M281 280l-15 15M245 316l15-15M281 316l-15-15" />
      </g>
    </svg>
  );
}
