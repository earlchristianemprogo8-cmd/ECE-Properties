import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GalleryImage } from "../data/modelGallery";
import SmartImage from "./SmartImage";

interface LightboxProps {
  images: GalleryImage[];
  index: number;
  title: string;
  onIndex: (index: number) => void;
  onClose: () => void;
}

export function GalleryLightbox({ images, index, title, onIndex, onClose }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = images.length;
  const image = images[index] ?? images[0];

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); }
      if (event.key === "ArrowRight") { event.preventDefault(); onIndex((index + 1) % count); }
      if (event.key === "ArrowLeft") { event.preventDefault(); onIndex((index - 1 + count) % count); }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; previous?.focus?.(); };
  }, [count, index, onClose, onIndex]);

  if (!image) return null;
  return createPortal(
    <div className="fixed inset-0 z-[120] flex flex-col bg-black/95 text-white" role="dialog" aria-modal="true" aria-label={`${title} photo viewer`}>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0"><p className="truncate font-display text-lg font-semibold">{title}</p><p className="text-xs text-white/65">{image.label} · {index + 1} of {count}</p></div>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close photo viewer" className="flex h-10 w-10 flex-none items-center justify-center rounded-lg border border-white/25 text-lg hover:bg-white/10">✕</button>
      </div>
      <div className="relative min-h-0 flex-1 px-2 sm:px-16">
        <SmartImage key={image.src} src={image.src} alt={image.alt} fit="contain" className="h-full w-full bg-transparent" />
        <button type="button" onClick={() => onIndex((index - 1 + count) % count)} aria-label="Previous photo" className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 sm:left-4"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
        <button type="button" onClick={() => onIndex((index + 1) % count)} aria-label="Next photo" className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 sm:right-4"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
      </div>
      <div className="flex gap-2 overflow-x-auto px-4 py-3" aria-label="Photo thumbnails">
        {images.map((item, i) => (
          <button key={item.key} type="button" onClick={() => onIndex(i)} aria-label={`Show ${item.label}`} aria-current={i === index} className={`w-24 flex-none overflow-hidden rounded-md border-2 ${i === index ? "border-[var(--primary)]" : "border-transparent opacity-70 hover:opacity-100"}`}>
            <SmartImage src={item.src} alt="" className="aspect-[3/2]" />
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
}

interface CarouselProps {
  images: GalleryImage[];
  title: string;
  heightClass?: string;
}

export default function GalleryCarousel({ images, title, heightClass = "h-72 sm:h-[440px]" }: CarouselProps) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = images.length;

  useEffect(() => { thumbs.current[index]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }, [index]);

  if (count === 0) {
    return <div className={`flex items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--secondary)] text-sm text-[var(--muted-foreground)] ${heightClass}`}>No photos available yet.</div>;
  }
  const current = images[Math.min(index, count - 1)];

  return (
    <div>
      <div className={`group relative overflow-hidden rounded-xl ${heightClass}`}>
        <button type="button" onClick={() => setLightbox(true)} className="block h-full w-full" aria-label={`Open ${current.label} full screen`}>
          <SmartImage key={current.src} src={current.src} alt={current.alt} className="h-full w-full" imgClassName="transition-transform duration-500 group-hover:scale-[1.02]" />
        </button>
        <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">{current.label}</span>
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-md bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">{index + 1} / {count} · Click to enlarge</span>
        <button type="button" onClick={() => setIndex((index - 1 + count) % count)} aria-label="Previous photo" className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1C1A17] shadow hover:bg-white"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
        <button type="button" onClick={() => setIndex((index + 1) % count)} aria-label="Next photo" className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1C1A17] shadow hover:bg-white"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label={`${title} photo thumbnails`}>
        {images.map((item, i) => (
          <button key={item.key} ref={(el) => { thumbs.current[i] = el; }} type="button" onClick={() => setIndex(i)} aria-label={`Show ${item.label}`} aria-current={i === index} className={`w-28 flex-none overflow-hidden rounded-lg border-2 text-left sm:w-32 ${i === index ? "border-[var(--primary)]" : "border-transparent hover:border-[var(--border)]"}`}>
            <SmartImage src={item.src} alt="" className="aspect-[3/2]" />
            <span className="block truncate bg-white px-1.5 py-1 text-[10px] font-semibold">{item.label}</span>
          </button>
        ))}
      </div>
      {lightbox && <GalleryLightbox images={images} index={index} title={title} onIndex={setIndex} onClose={() => setLightbox(false)} />}
    </div>
  );
}
