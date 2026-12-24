import { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { ASSET_EMBLEM } from '../lib/defaults';

interface BrandEmblemProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandEmblem({
  src,
  alt = 'Triveni Secondary School Emblem',
  size = 'md',
  className = '',
}: BrandEmblemProps) {
  const [failed, setFailed] = useState(false);
  const dims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12';

  if (failed) {
    return (
      <div
        className={`${dims} rounded-full bg-[#14532D] text-white flex items-center justify-center shrink-0 ${className}`}
        aria-label={alt}
      >
        <GraduationCap className="w-1/2 h-1/2" />
      </div>
    );
  }

  return (
    <img
      src={src || ASSET_EMBLEM}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${dims} rounded-full object-cover bg-white border border-slate-200 shrink-0 ${className}`}
    />
  );
}
