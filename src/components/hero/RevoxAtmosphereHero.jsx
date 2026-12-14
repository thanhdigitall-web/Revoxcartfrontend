import React, { useState, useEffect } from 'react';
import { ShieldCheck, Leaf, Clock, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

// Diamond faceted icon matching the diamond badge
const DiamondFacetedIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 3h12l4 7-10 11L2 10l4-7z" />
    <path d="M2 10h20" />
    <path d="M10 3l-2 7 4 11 4-11-2-7" />
  </svg>
);

export const RevoxAtmosphereHero = ({ onOpenConsultation }) => {
  // 0: Slide 0 (Front Cockpit), 1: Slide 1 (Rear Luxury Cabin)
  const [currentSlide, setCurrentSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  const slideDurationMs = 5500; // 5.5s per slide

  // Detect mobile viewport (< 768px): keep only Slide 0 on mobile, keep both slides on desktop
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const handleChange = (e) => {
      setIsMobile(e.matches);
      if (e.matches) {
        setCurrentSlide(0);
        setPrevSlide(null);
        setIsAnimating(false);
      }
    };
    handleChange(mq);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Trigger initial entrance animation on mount
  useEffect(() => {
    const t = setTimeout(() => setHasMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  // Listen to tab visibility to pause auto-slide when tab is inactive
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Forward transition strictly to the left (never rewinds backwards)
  const nextSlide = () => {
    if (isMobile || isAnimating) return;
    setPrevSlide(currentSlide);
    setCurrentSlide((prev) => (prev + 1) % 2);
    setIsAnimating(true);
  };

  // Reset animation state after 1000ms transition finishes
  useEffect(() => {
    if (!isAnimating) return;
    const timer = setTimeout(() => {
      setIsAnimating(false);
      setPrevSlide(null);
    }, 1000);
    return () => clearTimeout(timer);
  }, [isAnimating]);

  // Continuous auto-play (desktop only; pauses on user hover OR when tab is in background)
  useEffect(() => {
    if (isMobile || isHovered || isTabHidden) return;
    const timer = setInterval(() => {
      nextSlide();
    }, slideDurationMs);

    return () => clearInterval(timer);
  }, [isMobile, currentSlide, isAnimating, isHovered, isTabHidden]);

  const handleTouchStart = (e) => {
    if (isMobile) return;
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (isMobile || touchStartX === null || isAnimating) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      nextSlide();
    }
    setTouchStartX(null);
  };

  const handleScrollToProducts = () => {
    const section = document.getElementById('san-pham') || document.getElementById('why-recolor');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    } else if (onOpenConsultation) {
      onOpenConsultation('Khám phá nhóm sơn nội thất REVOX');
    }
  };

  const handleScrollToWhyRecolor = () => {
    const section = document.getElementById('why-recolor');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // -------------------------------------------------------------
  // SLIDE 0: Front Cockpit (Text on Left, Car on Right)
  // -------------------------------------------------------------
  const renderSlide0 = (isActive) => (
    <div className="w-full h-full relative flex items-center min-h-[100svh] sm:min-h-[760px] lg:min-h-[860px] xl:min-h-screen overflow-hidden">
      {/* Background Image & Vignettes */}
      <div className="absolute inset-0 z-0">
        <div
          className={`w-full h-full bg-no-repeat bg-cover bg-right lg:bg-center transition-transform duration-1000 ease-out ${
            isActive ? 'scale-100' : 'scale-105'
          }`}
          style={{
            backgroundImage: `url('/images/hero/revox-cockpit-clean.jpg')`,
          }}
        />
        <div className="absolute inset-0 pointer-events-none z-[1]" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-r from-[#07080a] via-[#07080a]/90 sm:via-[#07080a]/75 md:via-[#07080a]/50 to-transparent" />
          <div className="absolute top-0 left-0 right-0 h-44 bg-gradient-to-b from-[#07080a] via-[#07080a]/75 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#07080a] via-[#07080a]/80 to-transparent" />
          <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-[500px] h-[320px] bg-red-600/15 rounded-full blur-[130px]" />
        </div>
      </div>

      {/* Slide 0 Content (Left-Aligned in Grid) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-24 sm:pt-36 lg:pt-40 pb-12 sm:pb-20 lg:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-12 w-full">
          <div className="md:col-span-8 lg:col-span-7 xl:col-span-6 text-left">
            
            {/* Top Category Tag with Motion (Desktop only) */}
            <div
              className={`hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/20 border border-red-500/30 backdrop-blur-md mb-4 sm:mb-5 transition-all duration-700 ease-out ${
                isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-red-200">
                Hệ thống sơn nội thất ô tô chuyên dụng
              </span>
            </div>

            {/* Main Title with Cascading Kinetic Motion */}
            <h1 className="relative font-black tracking-tight leading-[1.06] sm:leading-[1.02] font-heading-now">
              <span
                className={`block text-[36px] sm:text-5xl md:text-6xl lg:text-[4rem] xl:text-[4.5rem] font-black italic text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] tracking-tight transition-all duration-700 delay-100 ease-out ${
                  isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-12'
                }`}
              >
                SƠN NỘI THẤT
              </span>
              <div
                className={`relative inline-block mt-1 sm:mt-2 transition-all duration-700 delay-200 ease-out ${
                  isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-12'
                }`}
              >
                <span className="block text-[36px] sm:text-5xl md:text-6xl lg:text-[4rem] xl:text-[4.5rem] font-black italic text-[#E51D24] tracking-tight drop-shadow-[0_0_28px_rgba(229,29,36,0.6)]">
                  Ô TÔ REVOX
                </span>
                <div className="absolute -left-16 sm:-left-24 -bottom-2 w-[140%] sm:w-[155%] h-8 pointer-events-none overflow-visible opacity-60">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 500 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="softRedGlowGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#E51D24" stopOpacity="0" />
                        <stop offset="25%" stopColor="#E51D24" stopOpacity="0.7" />
                        <stop offset="65%" stopColor="#FF2E3F" stopOpacity="0.85" />
                        <stop offset="90%" stopColor="#FF2E3F" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#FF2E3F" stopOpacity="0" />
                      </linearGradient>
                      <filter id="gentleGlowBlur1" x="-20%" y="-100%" width="140%" height="300%">
                        <feGaussianBlur stdDeviation="6" />
                      </filter>
                    </defs>
                    <path d="M 10 22 C 120 22, 210 14, 320 17 C 380 19, 435 22, 475 24" stroke="url(#softRedGlowGrad1)" strokeWidth="6" strokeLinecap="round" filter="url(#gentleGlowBlur1)" />
                  </svg>
                </div>
              </div>
            </h1>

            {/* Subheading with Motion */}
            <div
              className={`mt-3 sm:mt-6 text-[13px] sm:text-base lg:text-[17px] text-gray-200 font-normal leading-relaxed max-w-[270px] sm:max-w-lg drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] transition-all duration-700 delay-300 ease-out ${
                isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              {/* Short crisp copy on Mobile only */}
              <p className="sm:hidden text-white/90 font-medium">
                Phục hồi &amp; đổi màu da, nhựa, nỉ nội thất chuẩn OEM.
              </p>

              {/* Full copy on Desktop */}
              <div className="hidden sm:block">
                <p className="text-white/95 font-medium">
                  Phục hồi &amp; đổi màu da, nhựa, nỉ nội thất ô tô chuyên nghiệp.
                </p>
                <p className="text-gray-400 mt-1">
                  Giải pháp sơn &amp; vật tư chuẩn OEM cho garage, detailing studio và chủ xe.
                </p>
              </div>
            </div>

            {/* Action Buttons with Motion */}
            <div
              className={`mt-5 sm:mt-9 flex flex-wrap items-center gap-2.5 sm:gap-4 transition-all duration-700 delay-450 ease-out ${
                isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              <button
                type="button"
                onClick={handleScrollToProducts}
                className="group relative inline-flex items-center gap-1.5 sm:gap-2.5 px-4 sm:px-8 py-2.5 sm:py-4 rounded-full bg-gradient-to-r from-[#D71920] via-[#E51D24] to-[#FF2E3F] text-white font-bold text-[12px] sm:text-base border border-white/20 shadow-[0_0_28px_rgba(229,29,36,0.6),inset_0_1px_1px_rgba(255,255,255,0.35)] hover:shadow-[0_0_40px_rgba(229,29,36,0.9)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
              >
                <span>Xem nhóm sơn</span>
                <span className="text-sm sm:text-lg transition-transform duration-300 group-hover:translate-x-1.5">
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={handleScrollToWhyRecolor}
                className="inline-flex items-center px-4 sm:px-7 py-2.5 sm:py-4 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-[12px] sm:text-base border border-white/25 hover:border-white/40 backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
              >
                <span>Vì sao nên đổi màu?</span>
              </button>
            </div>

            {/* 3 Features Row with Motion */}
            <div
              className={`mt-6 sm:mt-12 pt-4 sm:pt-8 border-t border-white/15 w-full sm:max-w-2xl transition-all duration-700 delay-600 ease-out ${
                isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-nowrap sm:items-center sm:gap-7 md:gap-9">
                <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-1.5 sm:gap-3 px-2 py-2.5 sm:p-0 rounded-xl sm:rounded-none bg-white/[0.06] sm:bg-transparent border border-white/10 sm:border-0 backdrop-blur-sm sm:backdrop-blur-none">
                  <div className="text-red-400 sm:text-white flex-shrink-0">
                    <ShieldCheck className="w-4 h-4 sm:w-6 sm:h-6 stroke-[2]" />
                  </div>
                  <div>
                    <div className="text-[11px] sm:text-[15px] font-bold text-white tracking-wide leading-tight sm:whitespace-nowrap">
                      Bám dính tốt
                    </div>
                    <div className="hidden sm:block text-[13px] text-gray-400 font-normal whitespace-nowrap mt-0.5">
                      Độ bền cao
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block h-8 sm:h-9 w-[1px] bg-white/20 flex-shrink-0" />

                <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-1.5 sm:gap-3 px-2 py-2.5 sm:p-0 rounded-xl sm:rounded-none bg-white/[0.06] sm:bg-transparent border border-white/10 sm:border-0 backdrop-blur-sm sm:backdrop-blur-none">
                  <div className="text-red-400 sm:text-white flex-shrink-0">
                    <DiamondFacetedIcon className="w-4 h-4 sm:w-6 sm:h-6" />
                  </div>
                  <div>
                    <div className="text-[11px] sm:text-[15px] font-bold text-white tracking-wide leading-tight sm:whitespace-nowrap">
                      Màu sắc chân thực
                    </div>
                    <div className="hidden sm:block text-[13px] text-gray-400 font-normal whitespace-nowrap mt-0.5">
                      Tự nhiên như mới
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block h-8 sm:h-9 w-[1px] bg-white/20 flex-shrink-0" />

                <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-1.5 sm:gap-3 px-2 py-2.5 sm:p-0 rounded-xl sm:rounded-none bg-white/[0.06] sm:bg-transparent border border-white/10 sm:border-0 backdrop-blur-sm sm:backdrop-blur-none">
                  <div className="text-red-400 sm:text-white flex-shrink-0">
                    <Leaf className="w-4 h-4 sm:w-6 sm:h-6 stroke-[2]" />
                  </div>
                  <div>
                    <div className="text-[11px] sm:text-[15px] font-bold text-white tracking-wide leading-tight sm:whitespace-nowrap">
                      An toàn
                    </div>
                    <div className="hidden sm:block text-[13px] text-gray-400 font-normal whitespace-nowrap mt-0.5">
                      Không độc hại
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // -------------------------------------------------------------
  // SLIDE 1: Rear Luxury Cabin (Car on Left, Text on Right)
  // -------------------------------------------------------------
  const renderSlide1 = (isActive) => (
    <div className="w-full h-full relative flex items-center min-h-[640px] sm:min-h-[760px] lg:min-h-[860px] xl:min-h-screen overflow-hidden">
      {/* Background Image & Vignettes */}
      <div className="absolute inset-0 z-0">
        <div
          className={`w-full h-full bg-no-repeat bg-cover bg-left md:bg-[left_center] transition-transform duration-1000 ease-out ${
            isActive ? 'scale-100' : 'scale-105'
          }`}
          style={{
            backgroundImage: `url('/images/hero/revox-rear-seat-clean.jpg')`,
          }}
        />
        <div className="absolute inset-0 pointer-events-none z-[1]" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#07080a]/50 md:via-[#07080a]/80 to-[#07080a]/98" />
          <div className="absolute top-0 left-0 right-0 h-44 bg-gradient-to-b from-[#07080a] via-[#07080a]/75 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#07080a] via-[#07080a]/80 to-transparent" />
          <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[550px] h-[350px] bg-red-600/18 rounded-full blur-[140px]" />
        </div>
      </div>

      {/* Slide 1 Content (Anchored to the RIGHT column, Right-Aligned) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-24 sm:pt-36 lg:pt-40 pb-14 sm:pb-20 lg:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-12 w-full">
          {/* Spacer on the left */}
          <div className="hidden md:block md:col-span-4 lg:col-span-4 xl:col-span-5 pointer-events-none" aria-hidden="true" />

          {/* Right column: Content strictly anchored to the right half and RIGHT-ALIGNED */}
          <div className="md:col-span-8 lg:col-span-8 xl:col-span-7 flex flex-col items-end text-right ml-auto w-full">
            
            {/* Top Category Tag with Motion (Desktop only) */}
            <div
              className={`hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/20 border border-red-500/30 backdrop-blur-md mb-4 sm:mb-5 transition-all duration-700 ease-out ${
                isActive ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-red-200">
                Tiêu chuẩn phục hồi & đổi màu cao cấp
              </span>
            </div>

            {/* Main Title with Motion */}
            <h1 className="font-black tracking-tight leading-[1.12] sm:leading-[1.16] font-heading-now text-right w-full">
              <span
                className={`block text-[22px] sm:text-4xl md:text-5xl lg:text-[3.25rem] xl:text-[3.75rem] font-black italic text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] tracking-tight whitespace-nowrap transition-all duration-700 delay-100 ease-out ${
                  isActive ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'
                }`}
              >
                ĐÁNH THỨC
              </span>
              <span
                className={`block text-[22px] sm:text-4xl md:text-5xl lg:text-[3.25rem] xl:text-[3.75rem] font-black italic text-[#E51D24] tracking-tight drop-shadow-[0_0_28px_rgba(229,29,36,0.6)] whitespace-nowrap mt-0.5 sm:mt-2 transition-all duration-700 delay-200 ease-out ${
                  isActive ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'
                }`}
              >
                VẺ ĐẸP NỘI THẤT
              </span>
            </h1>

            {/* Subheading with Motion */}
            <div
              className={`mt-3 sm:mt-6 text-[12.5px] sm:text-base lg:text-[17px] text-gray-200 font-normal leading-relaxed max-w-[290px] sm:max-w-lg drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] text-right transition-all duration-700 delay-300 ease-out ${
                isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              <p className="text-white/95 font-medium">
                Tái tạo màu sắc, phục hồi bề mặt da,
              </p>
              <p className="text-gray-300 mt-1">
                hoàn thiện từng chi tiết.
              </p>
            </div>

            {/* Action Buttons with Motion */}
            <div
              className={`mt-5 sm:mt-9 flex flex-wrap items-center justify-end gap-2.5 sm:gap-4 w-full transition-all duration-700 delay-450 ease-out ${
                isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              <Link
                to="/giai-phap"
                className="group relative inline-flex items-center gap-1.5 sm:gap-2.5 px-4 sm:px-8 py-2.5 sm:py-4 rounded-full bg-gradient-to-r from-[#D71920] via-[#E51D24] to-[#FF2E3F] text-white font-bold text-[12px] sm:text-base border border-white/20 shadow-[0_0_28px_rgba(229,29,36,0.6),inset_0_1px_1px_rgba(255,255,255,0.35)] hover:shadow-[0_0_40px_rgba(229,29,36,0.9)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
              >
                <span>Khám phá dịch vụ</span>
                <span className="text-sm sm:text-lg transition-transform duration-300 group-hover:translate-x-1.5">
                  →
                </span>
              </Link>

              <button
                type="button"
                onClick={() => onOpenConsultation && onOpenConsultation('Tư vấn phục hồi và làm mới nội thất ô tô')}
                className="inline-flex items-center px-4 sm:px-7 py-2.5 sm:py-4 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-[12px] sm:text-base border border-white/25 hover:border-white/40 backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
              >
                <span>Liên hệ ngay</span>
              </button>
            </div>

            {/* 3 Features Row with Motion */}
            <div
              className={`mt-6 sm:mt-12 pt-4 sm:pt-8 border-t border-white/15 w-full transition-all duration-700 delay-600 ease-out ${
                isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-end gap-3.5 sm:gap-6 md:gap-8 pr-14 sm:pr-0">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="text-white flex-shrink-0">
                    <ShieldCheck className="w-4 h-4 sm:w-6 sm:h-6 text-white stroke-[2]" />
                  </div>
                  <div className="text-left">
                    <div className="text-[12px] sm:text-sm lg:text-[15px] font-bold text-white tracking-wide whitespace-nowrap">
                      Chất lượng
                    </div>
                    <div className="text-[11px] sm:text-xs text-gray-300 sm:text-gray-400 font-normal whitespace-nowrap mt-0.5">
                      vượt trội
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block h-7 sm:h-8 w-[1px] bg-white/20 flex-shrink-0" />

                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="text-white flex-shrink-0">
                    <DiamondFacetedIcon className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <div className="text-[12px] sm:text-sm lg:text-[15px] font-bold text-white tracking-wide whitespace-nowrap">
                      Công nghệ
                    </div>
                    <div className="text-[11px] sm:text-xs text-gray-300 sm:text-gray-400 font-normal whitespace-nowrap mt-0.5">
                      hiện đại
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block h-7 sm:h-8 w-[1px] bg-white/20 flex-shrink-0" />

                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="text-white flex-shrink-0">
                    <Clock className="w-4 h-4 sm:w-6 sm:h-6 text-white stroke-[2]" />
                  </div>
                  <div className="text-left">
                    <div className="text-[12px] sm:text-sm lg:text-[15px] font-bold text-white tracking-wide whitespace-nowrap">
                      Bảo hành
                    </div>
                    <div className="text-[11px] sm:text-xs text-gray-300 sm:text-gray-400 font-normal whitespace-nowrap mt-0.5">
                      dài hạn
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Compute CSS classes for each slide to ensure 100% reliable leftward slide-in/out
  const getSlideClass = (slideIdx) => {
    const base = 'absolute inset-0 w-full h-full overflow-hidden ';
    if (isAnimating) {
      if (currentSlide === slideIdx) {
        return base + 'z-20 animate-hero-slide-in pointer-events-auto';
      }
      if (prevSlide === slideIdx) {
        return base + 'z-10 animate-hero-slide-out pointer-events-none';
      }
      return base + 'z-0 opacity-0 pointer-events-none';
    }
    // Static state (resting)
    if (currentSlide === slideIdx) {
      return base + 'z-10 opacity-100 translate-x-0 pointer-events-auto';
    }
    return base + 'z-0 opacity-0 pointer-events-none';
  };

  return (
    <section
      className="relative w-full min-h-[100svh] sm:min-h-[760px] lg:min-h-[860px] xl:min-h-screen bg-[#07080a] text-white overflow-hidden select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 100% Reliable GPU Accelerated Keyframes for Unidirectional Leftward Transitions */}
      <style>{`
        @keyframes heroSlideOutLeft {
          0% { transform: translateX(0%); opacity: 1; }
          100% { transform: translateX(-100%); opacity: 0.2; }
        }
        @keyframes heroSlideInRight {
          0% { transform: translateX(100%); opacity: 0.6; }
          100% { transform: translateX(0%); opacity: 1; }
        }
        .animate-hero-slide-out {
          animation: heroSlideOutLeft 1000ms cubic-bezier(0.25, 1, 0.5, 1) forwards;
          will-change: transform, opacity;
        }
        .animate-hero-slide-in {
          animation: heroSlideInRight 1000ms cubic-bezier(0.25, 1, 0.5, 1) forwards;
          will-change: transform, opacity;
        }
      `}</style>

      {/* Slide 0 Container */}
      <div className={getSlideClass(0)}>
        {renderSlide0(currentSlide === 0 && hasMounted)}
      </div>

      {/* Slide 1 Container (Desktop only — hidden on mobile) */}
      {!isMobile && (
        <div className={getSlideClass(1)}>
          {renderSlide1(currentSlide === 1)}
        </div>
      )}

      {/* Mobile-Only Bottom Ambient Glow & Scroll Cue for Soft Transition into White Sheet */}
      <div
        aria-hidden="true"
        className="sm:hidden pointer-events-none absolute inset-x-0 bottom-0 h-28 z-20 bg-gradient-to-t from-black via-black/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="sm:hidden pointer-events-none absolute inset-x-0 bottom-0 h-16 z-20"
        style={{
          background:
            'radial-gradient(65% 100% at 50% 100%, rgba(229, 29, 36, 0.22) 0%, transparent 75%)',
        }}
      />
      <button
        type="button"
        onClick={handleScrollToWhyRecolor}
        aria-label="Cuộn xuống xem thêm"
        className="sm:hidden absolute bottom-10 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/15 backdrop-blur-md text-[11px] font-semibold text-white/85 tracking-wide shadow-[0_6px_20px_rgba(0,0,0,0.45)] active:scale-95 transition-transform"
      >
        <span>Khám phá thêm</span>
        <ChevronDown className="w-3.5 h-3.5 text-red-400 animate-bounce" />
      </button>
    </section>
  );
};

export default RevoxAtmosphereHero;
