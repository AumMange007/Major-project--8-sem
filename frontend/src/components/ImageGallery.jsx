import { useEffect, useState } from 'react';

/**
 * Image gallery for listing detail page.
 * Shows an interactive main hero image with thumbnail selector,
 * full-size view modal support, and a clean fallback when no images exist.
 */
export default function ImageGallery({ images, title }) {
  const [active, setActive] = useState(0);
  const [failedImages, setFailedImages] = useState({});

  // Reset active index if images change
  useEffect(() => {
    setActive(0);
    setFailedImages({});
  }, [images]);

  const validImages = Array.isArray(images)
    ? images.map((img, idx) => (typeof img === 'string' ? { id: idx, url: img } : img))
    : [];

  if (validImages.length === 0) {
    return (
      <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 border border-slate-200 flex flex-col items-center justify-center text-slate-400 p-8 text-center shadow-inner">
        <span className="text-6xl mb-3 opacity-60">📷</span>
        <p className="text-sm font-semibold text-slate-600">No photos uploaded for this listing</p>
        <p className="text-xs text-slate-400 mt-1">The seller did not include photos when posting.</p>
      </div>
    );
  }

  const activeImg = validImages[active];
  const hasFailed = failedImages[active];

  return (
    <div className="space-y-3.5">
      {/* Main hero display */}
      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-sm flex items-center justify-center">
        {!hasFailed && activeImg?.url ? (
          <img
            src={activeImg.url}
            alt={`${title} — image ${active + 1}`}
            onError={() => setFailedImages((prev) => ({ ...prev, [active]: true }))}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-400 p-4">
            <span className="text-4xl mb-1">⚠️</span>
            <span className="text-xs font-medium text-slate-500">Image failed to load</span>
          </div>
        )}

        {/* Image count pill */}
        <span className="absolute bottom-3 right-3 rounded-full bg-navy-950/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
          {active + 1} / {validImages.length}
        </span>
      </div>

      {/* Thumbnails row */}
      {validImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1.5 scrollbar-thin">
          {validImages.map((img, idx) => {
            const isSelected = idx === active;
            return (
              <button
                key={img.id ?? idx}
                type="button"
                onClick={() => setActive(idx)}
                className={`relative flex-shrink-0 h-20 w-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-teal-500 ring-2 ring-teal-500/20 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 opacity-70 hover:opacity-100'
                }`}
                aria-label={`View photo ${idx + 1}`}
              >
                <img
                  src={img.url}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
