import { useEffect, useRef, useState } from "react";

interface Props {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fit?: "cover" | "contain";
  label?: string;
}

/** Image with a loading skeleton and a neutral placeholder when the file is missing. */
export default function SmartImage({ src, alt, className = "", imgClassName = "", fit = "cover", label }: Props) {
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setStatus("loading");
    const img = ref.current;
    if (img?.complete) setStatus(img.naturalWidth > 0 ? "ready" : "missing");
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-[#ebe6dc] ${className}`}>
      {status !== "missing" && (
        <img
          ref={ref}
          src={src}
          alt={alt}
          loading="lazy"
          draggable={false}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("missing")}
          className={`h-full w-full transition-opacity duration-300 ${fit === "contain" ? "object-contain" : "object-cover"} ${status === "ready" ? "opacity-100" : "opacity-0"} ${imgClassName}`}
        />
      )}
      {status === "loading" && <div className="absolute inset-0 animate-pulse bg-[#e4ded2]" aria-hidden="true" />}
      {status === "missing" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#ebe6dc] text-[#8A7D6B]" role="img" aria-label={`${alt} — image not available yet`}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 17-5-5-9 8" /></svg>
          <span className="text-xs font-medium">{label ?? "Photo coming soon"}</span>
        </div>
      )}
    </div>
  );
}
