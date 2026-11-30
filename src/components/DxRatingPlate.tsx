import React from 'react';
import { getRatingTier } from '../utils/analytics';

interface DxRatingPlateProps {
  rating: number;
  size?: 'sm' | 'lg';
}

export const DxRatingPlate: React.FC<DxRatingPlateProps> = ({ rating, size = 'lg' }) => {
  const tier = getRatingTier(rating);
  const digits = String(Math.max(0, Math.floor(rating))).split('');

  const isSmall = size === 'sm';
  const frameClass = isSmall ? 'w-full p-[2px] rounded-lg' : 'inline-block p-[4px] rounded-xl';
  const innerRadius = isSmall ? 'rounded-[6px]' : 'rounded-[8px]';
  const tileSize = isSmall ? 'flex-1 h-7 text-xs' : 'w-9 h-12 text-2xl';

  return (
    <div
      className={`bg-gradient-to-r ${tier.gradient} ${frameClass}`}
      aria-label={`DX Rating ${rating} (${tier.label})`}
    >
      <div
        className={`flex divide-x divide-white/15 overflow-hidden border border-black/50 bg-[#48484c] ${innerRadius}`}
      >
        {digits.map((digit, idx) => (
          <div
            key={idx}
            className={`relative flex items-center justify-center font-mono font-semibold tabular-nums text-[#fde047] select-none ${tileSize}`}
          >
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] bg-white/[0.12]" />
            <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]">
              {digit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
