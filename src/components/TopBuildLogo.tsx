import React from 'react';

interface TopBuildLogoProps {
  variant?: 'light' | 'dark' | 'mark-only';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const TopBuildLogo: React.FC<TopBuildLogoProps> = ({
  variant = 'light',
  className = '',
  size = 'md',
}) => {
  // Determine text color based on variant
  // 'light' = white text for dark background
  // 'dark' = dark text for light background
  const topColor = variant === 'dark' ? '#18181b' : '#ffffff';
  const buildColor = '#f25822'; // Brand Orange
  const constrColor = variant === 'dark' ? '#3f3f46' : '#d4d4d8';

  const scaleMap = {
    sm: 'h-7',
    md: 'h-9',
    lg: 'h-12',
    xl: 'h-16',
  };

  if (variant === 'mark-only') {
    return (
      <div className={`inline-flex items-center ${className}`}>
        <svg
          viewBox="0 0 100 115"
          className={scaleMap[size]}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Hexagon Outer Frame Left Segment (Dark/White) */}
          <path
            d="M50 4 L10 27 L10 88 L50 111"
            stroke={topColor}
            strokeWidth="7"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          {/* Hexagon Outer Frame Right Segment (Orange) */}
          <path
            d="M50 4 L90 27 L90 88 L50 111"
            stroke={buildColor}
            strokeWidth="7"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />

          {/* Letter T (Left Side) */}
          <path
            d="M22 36 H44 M33 36 V80"
            stroke={topColor}
            strokeWidth="9"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />

          {/* Letter B (Right Side) */}
          <path
            d="M48 36 H68 C76 36 80 40 80 47 C80 53 75 57 68 57 H48 M48 57 H70 C79 57 84 62 84 70 C84 78 78 80 69 80 H48 V36"
            stroke={buildColor}
            strokeWidth="9"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3.5 select-none ${className}`}>
      {/* Icon Mark */}
      <svg
        viewBox="0 0 100 115"
        className={`${scaleMap[size]} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Hexagon Frame Left Side */}
        <path
          d="M50 6 L12 28 L12 86 L50 108"
          stroke={topColor}
          strokeWidth="8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Hexagon Frame Right Side */}
        <path
          d="M50 6 L88 28 L88 86 L50 108"
          stroke={buildColor}
          strokeWidth="8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />

        {/* T Letter */}
        <path
          d="M23 37 H42 M32 37 V78"
          stroke={topColor}
          strokeWidth="9.5"
          strokeLinecap="square"
        />

        {/* B Letter */}
        <path
          d="M48 37 H66 C74 37 78 41 78 48 C78 54 73 57 66 57 H48 M48 57 H68 C77 57 82 61 82 70 C82 78 76 78 68 78 H48 V37"
          stroke={buildColor}
          strokeWidth="9.5"
          strokeLinecap="square"
        />
      </svg>

      {/* Wordmark Typography */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center tracking-wider font-extrabold text-lg sm:text-2xl leading-none uppercase font-display">
          <span style={{ color: topColor }}>TOP</span>
          <span style={{ color: buildColor }} className="ml-0.5">BUILD</span>
        </div>
        
        {/* CONSTRUCTION Subtext with lines */}
        <div className="flex items-center gap-1.5 mt-1">
          <span className="w-2.5 h-[1.5px]" style={{ backgroundColor: buildColor }}></span>
          <span
            className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.28em] leading-none font-mono"
            style={{ color: constrColor }}
          >
            CONSTRUCTION
          </span>
          <span className="w-2.5 h-[1.5px]" style={{ backgroundColor: buildColor }}></span>
        </div>
      </div>
    </div>
  );
};
