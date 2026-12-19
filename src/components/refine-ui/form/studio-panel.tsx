import { ThemeToggle } from "@/components/refine-ui/theme/theme-toggle";

export function StudioPanel() {
  return (
    <header className="relative isolate flex items-center justify-between gap-3 overflow-hidden bg-linear-to-br from-forest to-forest-end px-6 py-7 text-forest-foreground sm:px-10 sm:py-9 md:items-start md:p-8 lg:p-11">
      <div>
        <p className="font-serif text-[30px] leading-none tracking-[-0.04em] sm:text-4xl lg:text-[42px]">
          QuinTeriors
        </p>
        <p className="mt-3 text-[10px] font-semibold tracking-[0.2em] text-action uppercase">
          Studio workspace
        </p>
      </div>
      <ThemeToggle className="shrink-0 bg-forest/70 dark:bg-forest/70" />

      <svg
        viewBox="0 0 480 438"
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 top-2 -right-12 w-72 max-w-none fill-none stroke-action opacity-50 sm:w-96 md:inset-auto md:bottom-0 md:left-0 md:max-h-[76%] md:w-full md:opacity-100"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        preserveAspectRatio="xMidYMax meet"
      >
        {/* The repeated arches echo the workspace banners. */}
        <g strokeWidth="0.8" opacity="0.45">
          {Array.from({ length: 19 }, (_, i) => (
            <path key={i} d="M36 359V157a132 132 0 0 1 264 0v202" transform={`translate(${i * 8} 0)`} />
          ))}
        </g>

        <g className="hidden md:block">
          <path d="M0 359h480M0 367h480" opacity=".5" />
          <g opacity=".6" strokeWidth=".8">
            <ellipse cx="240" cy="383" rx="202" ry="28" />
            <ellipse cx="240" cy="383" rx="192" ry="24" />
            <ellipse cx="240" cy="383" rx="182" ry="20" />
          </g>

          {/* Pendant light */}
          <path d="M355 0v117" />
          <g className="fill-forest">
            <rect x="348" y="117" width="14" height="18" rx="4" />
            <circle cx="355" cy="175" r="13" className="fill-action" />
            <path d="M300 178a55 50 0 0 1 110 0z" />
          </g>
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M355 128q${(i - 3) * 14} 9 ${(i - 3) * 14} 50`} opacity=".65" strokeWidth=".85" />
          ))}

          {/* Fluted side table and stoneware */}
          <g className="fill-forest">
            <path d="M338 300v69q33 10 66 0v-69z" />
            <path d="M325 292q46-9 92 0v9q-46 8-92 0z" />
            <path d="M325 292q46 8 92 0" />
            {Array.from({ length: 13 }, (_, i) => (
              <path key={i} d={`M${341 + 5 * i} 306v${64 - Math.abs(6 - i) * 0.5}`} opacity=".65" strokeWidth=".9" />
            ))}
            <path d="M357 292c-24-23 6-30 5-41h-1v-6h16v6h-1c-1 11 29 18 5 41q-12 3-24 0z" />
            <path d="M362 251h14m-14 38q-11-13 0-24" />
          </g>
          <path d="M369 245q-7-25-27-41m28 41q6-28 33-44m-25 23 15-3" />
          <path className="fill-action" stroke="none" d="M351 213q-16 0-19-17 16 3 19 17m10 13q-19 0-20-10 18 1 20 10m-1-2q-8-13 0-22 8 12 0 22m34-16q2-14 18-15-5 13-18 15m-9 7q-4-13 5-19 4 12-5 19m4 7q11-13 23-6-8 9-23 6" />

          {/* Lounge chair */}
          <g className="fill-forest">
            <path d="m101 349-6 33h12l10-32m147 0 10 32h12l-6-33" />
            <path d="M93 312c-16-94 3-133 95-133s111 39 95 133z" />
            <path d="M107 280c-6-78 15-88 81-88s87 10 81 88" opacity=".7" />
            <path d="M99 303c-7-41 46-48 89-48s96 7 89 48" />
            <path d="M138 256q6-27-5-42l4-4q34 11 67-3l4 3q-4 22 4 45l-3 4q-37-6-68 1z" className="fill-forest-end" />
            <path d="m137 214 14 10m52-11-6 9m-54 33 9-10m55 10-9-9" opacity=".7" />
            <path d="M65 286c-6-41 41-45 50-9l8 36h130l8-36c9-36 56-32 50 9l-8 50q-3 22-29 22H102q-26 0-29-22z" />
            <path d="M110 312q-4-24 21-27 57-7 114 0 25 3 21 27z" className="fill-forest-end" />
            <path d="M79 264q16-8 21 21l6 30q82 8 164 0l6-30q5-29 21-21m-215 75q106 12 212 0" opacity=".75" />
          </g>
        </g>
      </svg>
    </header>
  );
}
