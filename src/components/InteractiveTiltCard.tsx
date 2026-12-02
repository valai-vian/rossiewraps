import React, { useRef, useState } from 'react';

interface InteractiveTiltCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  maxTilt?: number;
  baseRotateDeg?: number;
}

export function InteractiveTiltCard({
  children,
  className = '',
  glowColor = 'rgba(255, 92, 138, 0.12)',
  maxTilt = 6,
  baseRotateDeg = 0,
}: InteractiveTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 50, y: 50, rx: 0, ry: 0, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;

    const nx = (px - 50) / 50; // -1 to 1
    const ny = (py - 50) / 50; // -1 to 1

    setCoords({
      x: px,
      y: py,
      rx: -ny * maxTilt,
      ry: nx * maxTilt,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setCoords({ x: 50, y: 50, rx: 0, ry: 0, active: false });
  };

  const transformStyle = coords.active
    ? `perspective(900px) rotateX(${coords.rx.toFixed(2)}deg) rotateY(${coords.ry.toFixed(2)}deg) translateY(-4px) scale(1.01)`
    : `perspective(900px) rotateX(0deg) rotateY(0deg) rotate(${baseRotateDeg}deg) translateY(0px) scale(1)`;

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: transformStyle,
        transition: coords.active
          ? 'transform 90ms ease-out, box-shadow 200ms ease-out'
          : 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 260ms ease-out',
      }}
      className={`relative will-change-transform ${className}`}
    >
      {/* Dynamic radial cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-10 transition-opacity duration-200"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${coords.x}% ${coords.y}%, ${glowColor}, transparent 70%)`,
        }}
      />
      {children}
    </div>
  );
}
