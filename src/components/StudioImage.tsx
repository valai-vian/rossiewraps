import { Gift } from 'lucide-react';
import { useState } from 'react';

interface StudioImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export function StudioImage({ src, alt, className = '' }: StudioImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F7ECE6] text-[#3D2322]/60 px-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gift className="w-7 h-7 text-[#FF5C8A]/70 mb-2" strokeWidth={1.5} />
        <span className="text-xs font-medium text-[#3D2322]/70 line-clamp-2 max-w-[160px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
