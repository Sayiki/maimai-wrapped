import React from 'react';

interface CabinetRingMarkProps {
  className?: string;
}

export const CabinetRingMark: React.FC<CabinetRingMarkProps> = ({ className = 'h-5 w-5' }) => {
  const segments = Array.from({ length: 8 }).map((_, i) => {
    const startAngle = (i * 45 + 6) * (Math.PI / 180);
    const endAngle = ((i + 1) * 45 - 6) * (Math.PI / 180);
    const r = 9;
    const cx = 12;
    const cy = 12;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  });

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      {segments.map((d, idx) => (
        <path key={idx} d={d} opacity={idx === 0 || idx === 4 ? 1 : 0.45} />
      ))}
      <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" opacity={0.85} />
    </svg>
  );
};
