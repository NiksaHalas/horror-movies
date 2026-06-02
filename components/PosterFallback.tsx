// Renders a dark, on theme poster when no image URL exists.
export default function PosterFallback({
  title,
  className = "",
}: {
  title: string;
  className?: string;
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-black ${className}`}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,255,255,0.04) 2px, rgba(255,255,255,0.04) 4px), radial-gradient(circle, transparent 20%, #000 115%)",
        }}
        aria-hidden
      />
      <span className="relative z-10 font-creep text-[clamp(1rem,8vw,1.65rem)] sm:text-[clamp(1rem,3vw,1.75rem)] text-bone/90 text-center px-4 leading-snug drop-shadow-[0_0_12px_rgba(255,0,0,0.75)] break-words">
        {title}
      </span>
    </div>
  );
}
