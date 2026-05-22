import { useEffect, useState } from "react";

const fallbackImage =
  "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&h=800&fit=crop";

export function BlogImage({
  src,
  alt,
  fit = "cover",
  className = "",
  imageClassName = "",
  loading = "lazy",
  decoding = "async",
  fetchPriority,
}) {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackImage);

  useEffect(() => {
    setCurrentSrc(src || fallbackImage);
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
      <img
        src={currentSrc}
        alt=""
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-xl"
        aria-hidden="true"
        loading={loading}
        decoding={decoding}
      />
      <img
        src={currentSrc}
        alt={alt}
        className={`h-full w-full ${fit === "contain" ? "object-contain" : "object-cover"} ${imageClassName}`}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        onError={() => setCurrentSrc(fallbackImage)}
      />
    </div>
  );
}
