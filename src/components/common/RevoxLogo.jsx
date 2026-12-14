import React from 'react';

export const RevoxLogo = ({
  variant = 'dark', // 'dark' (for light backgrounds) | 'white' (for dark backgrounds) | 'emblem' (red R icon only)
  className = 'h-6 sm:h-7 md:h-8 w-auto',
  showTagline = false,
  taglineClassName = 'text-[9px] uppercase tracking-widest text-revox-neutral-dark font-medium -mt-0.5'
}) => {
  const logoSrc =
    variant === 'white'
      ? '/images/logo/revox/revox-main-logo-white.png?v=3'
      : variant === 'emblem'
      ? '/images/logo/revox/revox-emblem.png?v=3'
      : '/images/logo/revox/revox-main-logo.png?v=3';

  return (
    <div className="inline-flex flex-col items-start select-none">
      <img
        src={logoSrc}
        alt="REVOX - Sơn Nội Thất Ô Tô"
        className={`${className} object-contain transition-transform duration-200 hover:scale-[1.02]`}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = '/images/logo/revox/revox-main-logo.jpg?v=3';
        }}
      />
      {showTagline && (
        <span className={taglineClassName}>
          Automotive Coating
        </span>
      )}
    </div>
  );
};

export default RevoxLogo;

