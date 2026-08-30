import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface TopBuildLogoProps {
  variant?: 'light' | 'dark';
  position?: 'header' | 'footer';
  className?: string;
}

export const TopBuildLogo: React.FC<TopBuildLogoProps> = ({ variant = 'dark', position = 'header', className = '' }) => {
  const isLight = variant === 'light'; // isLight === true means white/light elements on dark bg
  const { content } = useSiteContent();
  const company = content.company;

  const isFooter = position === 'footer';
  const logoType = isFooter 
    ? (company.footerLogoType || company.logoType || 'default') 
    : (company.logoType || 'default');

  // Select appropriate custom image URL based on surface and background tone
  let rawUrl: string | undefined;
  if (isFooter) {
    rawUrl = company.customFooterLogoUrl || company.customLogoDarkBgUrl || company.customLogoUrl;
  } else {
    if (isLight) {
      // Dark background surface (e.g. Hero transparent navbar) -> Light/White logo
      rawUrl = company.customLogoDarkBgUrl || company.customLogoUrl;
    } else {
      // Light background surface (e.g. Scrolled white navbar or white page) -> Dark logo
      rawUrl = company.customLogoLightBgUrl || company.customLogoUrl;
    }
  }

  const cleanUrl = typeof rawUrl === 'string' ? rawUrl.trim() : '';

  if (logoType === 'custom_image' && cleanUrl.length > 0) {
    return (
      <div className={`flex items-center select-none ${className}`}>
        <img
          src={cleanUrl}
          alt={company.name || 'TOPBUILD'}
          className="h-8 max-w-[200px] object-contain"
          onError={(e) => {
            // Fallback if custom image fails to load
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>
    );
  }

  if (logoType === 'text_only') {
    return (
      <div className={`flex flex-col leading-none select-none ${className}`}>
        <span className={`text-[18px] font-extrabold tracking-tight ${isLight ? 'text-white' : 'text-[#111111]'}`}>
          {company.name ? company.name.split(' ')[0] : 'TOPBUILD'}
        </span>
        <span className={`text-[9px] font-semibold tracking-[0.2em] uppercase mt-0.5 ${isLight ? 'text-neutral-300' : 'text-neutral-500'}`}>
          {company.name && company.name.split(' ').slice(1).join(' ') ? company.name.split(' ').slice(1).join(' ') : 'CONSTRUCTION'}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Precision Geometric Construction Mark */}
      <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Base structural block */}
          <rect x="2" y="20" width="14" height="14" rx="1.5" fill="#111111" className={isLight ? 'fill-white' : 'fill-[#111111]'} />
          <rect x="20" y="20" width="14" height="14" rx="1.5" fill="#111111" className={isLight ? 'fill-white' : 'fill-[#111111]'} />
          {/* Ascending apex block in Brand Orange */}
          <rect x="11" y="2" width="14" height="14" rx="1.5" fill="#F26B21" />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span className={`text-[17px] font-extrabold tracking-tight ${isLight ? 'text-white' : 'text-[#111111]'}`}>
          {company.name ? company.name.split(' ')[0] : 'TOPBUILD'}
        </span>
        <span className={`text-[9px] font-semibold tracking-[0.2em] uppercase mt-0.5 ${isLight ? 'text-neutral-300' : 'text-neutral-500'}`}>
          {company.name && company.name.split(' ').slice(1).join(' ') ? company.name.split(' ').slice(1).join(' ') : 'CONSTRUCTION'}
        </span>
      </div>
    </div>
  );
};
