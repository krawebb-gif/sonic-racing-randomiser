import { useState } from "react";

export default function GameImage({
  src,
  alt,
  className = "",
  fallback = "🏎️",
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div className={`game-image ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <div className="image-placeholder">
          <span>{fallback}</span>
        </div>
      )}
    </div>
  );
}