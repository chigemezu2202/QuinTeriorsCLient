import type { ReactNode } from "react";

type WorkspaceBannerProps = {
  title: string;
  eyebrow?: ReactNode;
  children?: ReactNode;
};

export function WorkspaceBanner({ title, eyebrow, children }: WorkspaceBannerProps) {
  return (
    <header className="relative isolate flex flex-col items-start gap-5 overflow-hidden rounded-[15px] bg-linear-to-r from-forest to-forest-end p-[22px] text-forest-foreground @min-[36rem]/main:flex-row @min-[36rem]/main:items-center @min-[36rem]/main:justify-between @min-[36rem]/main:px-[34px] @min-[36rem]/main:py-[30px]">
      <svg
        aria-hidden="true"
        viewBox="0 0 368 165"
        className="pointer-events-none absolute top-2 right-0 -z-10 w-[430px] max-w-none fill-none stroke-action opacity-15 @min-[36rem]/main:w-[368px] @min-[36rem]/main:opacity-35"
        strokeWidth="0.8"
      >
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d="M1 165V90a89 89 0 0 1 178 0v75" transform={`translate(${i * 8.35} ${i < 11 ? 0 : 5})`} />
        ))}
      </svg>
      <div>
        <p className="flex gap-3.5 text-[10px] leading-3 font-semibold tracking-[0.19em] text-action uppercase">
          {eyebrow ?? <>QuinTeriors <span aria-hidden="true">/</span> Workspace</>}
        </p>
        <h1 className="mt-2.5 font-serif text-[clamp(1.65rem,7.7vw,1.875rem)] leading-[35px] tracking-[-0.04em] @min-[36rem]/main:text-[43px] @min-[36rem]/main:leading-[51px]">
          {title}
        </h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5 empty:hidden">{children}</div>}
    </header>
  );
}

export const bannerAction = "h-[41px] gap-2.5 rounded-lg shadow-none has-[>svg]:px-[17px] focus-visible:ring-action";

export const bannerOutline = "h-[41px] rounded-lg border-action/50 bg-forest/80 text-action shadow-none hover:bg-sidebar-accent hover:text-forest-foreground focus-visible:ring-action dark:border-action/50 dark:bg-forest/80 dark:hover:bg-sidebar-accent";
