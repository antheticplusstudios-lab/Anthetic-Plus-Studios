import MetallicPaint from "@/components/MetallicPaint";

/** Shared official brand mark used by the site and workspace shells. */
function MetallicLogoImage({
  src,
  alt,
  className,
  lightMode = true,
}: {
  src: string;
  alt: string;
  className: string;
  lightMode?: boolean;
}) {
  return (
    <span className={`brand-3d-face relative inline-block shrink-0 ${className}`}>
      <img
        src={src}
        alt={alt}
        aria-hidden={alt ? undefined : true}
        draggable={false}
        className="brand-3d-art block h-full w-full object-contain invert dark:invert-0"
      />
      <MetallicPaint
        imageSrc={src}
        color="#f4f4f4"
        density={2.2}
        softness={0.12}
        dispersion={0.18}
        distortion={0.08}
        edgeBend={0.72}
        angle={70}
        speed={0.42}
        scale={0.88}
        mouseTilt={0.16}
        lightMode={lightMode}
        intro
        className="pointer-events-none"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
    </span>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`brand-3d-stage ${
        compact
          ? "inline-flex items-center"
          : "inline-flex min-w-0 items-center gap-1.5 sm:gap-2"
      }`}
    >
      <MetallicLogoImage
        src="/brand/autumics-symbol.svg"
        alt=""
        className="aspect-[467/211] h-8 max-[380px]:h-7 sm:h-9"
      />
      {!compact && (
        <span className="brand-3d-wordmark block min-w-0 leading-none">
          <MetallicLogoImage
            src="/brand/autumics-wordmark.svg"
            alt="Autumic"
            className="aspect-[526/70] h-[11px] max-w-[88px] max-[380px]:h-[9px] max-[380px]:max-w-[68px] sm:h-[15px] sm:max-w-[124px]"
          />
          <span className="mt-1.5 hidden truncate text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground sm:block">
            Build To Automate
          </span>
        </span>
      )}
    </span>
  );
}
