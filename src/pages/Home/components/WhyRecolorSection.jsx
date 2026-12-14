import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ArrowRight,
  Palette,
  RefreshCw,
  ShieldCheck,
  Wallet,
  Play,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Reveal } from '../../../components/common/Reveal';
import { whyRecolorReasons } from '../../../data/solutionsData';

const mobileWhyReasons = [
  {
    id: 1,
    icon: RefreshCw,
    title: 'Làm mới nội thất',
    desc: 'Khắc phục bạc màu, trầy xước.',
  },
  {
    id: 2,
    icon: ShieldCheck,
    title: 'Phục hồi chất liệu',
    desc: 'Giữ vẻ đẹp và cảm giác bề mặt da.',
  },
  {
    id: 3,
    icon: Palette,
    title: 'Đổi màu theo sở thích',
    desc: 'Tùy chọn màu sắc cá tính.',
  },
  {
    id: 4,
    icon: Wallet,
    title: 'Tiết kiệm chi phí',
    desc: 'Hạn chế thay mới phụ tùng.',
  },
];

export const WhyRecolorSection = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef(null);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <section
      id="why-recolor"
      className="relative z-20 -mt-7 sm:mt-0 pt-5 pb-12 sm:py-20 bg-white rounded-t-[28px] sm:rounded-none shadow-[0_-18px_40px_rgba(0,0,0,0.45)] sm:shadow-none overflow-hidden border-b border-revox-neutral-border/60"
    >
      {/* Mobile-Only Curved Sheet Handle Accent */}
      <div className="sm:hidden flex justify-center mb-5" aria-hidden="true">
        <div className="w-12 h-1 rounded-full bg-slate-200 overflow-hidden flex justify-center">
          <span className="w-5 h-full rounded-full bg-revox-red/75" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
          
          {/* Left Column (Desktop) / Bottom (Mobile): Visual Video & Image Showcase */}
          <div className="lg:col-span-6 order-2 lg:order-1 min-w-0">
            <Reveal variant="fade-right" duration={700}>
              <div>
                {/* Main Media Frame */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-revox-neutral-border bg-[#07080a] group h-[460px] sm:h-[520px]">
                  <div className="relative w-full h-full">
                    <video
                      ref={videoRef}
                      src="/videos/doi-mau-noi-that.mp4"
                      poster="/images/color-change/before-after-01.jpg"
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                      className="w-full h-full object-cover"
                    />

                    {/* Video Vignette Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

                    {/* Top Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-10">
                      <div className="bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold text-white shadow-md border border-white/15 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-revox-red animate-pulse" />
                        <span>Video đổi màu nội thất thực tế</span>
                      </div>

                      {/* Sound & Play Controls */}
                      <div className="flex items-center gap-2 pointer-events-auto">
                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label={isPlaying ? 'Tạm dừng video' : 'Phát video'}
                          className="w-9 h-9 rounded-full bg-black/60 hover:bg-revox-red text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
                        >
                          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={toggleMute}
                          aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                          className="w-9 h-9 rounded-full bg-black/60 hover:bg-revox-red text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
                        >
                          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Bottom Info Overlay */}
                    <div className="absolute bottom-6 left-6 right-6 text-white pointer-events-none z-10">
                      <div className="text-xs uppercase tracking-widest text-[#E51D24] font-bold mb-1">
                        Đổi màu & Phục hồi nội thất
                      </div>
                      <h4 className="text-lg sm:text-xl font-bold drop-shadow-md">
                        Quy trình hoàn thiện thực tế trên xe
                      </h4>
                      <p className="hidden sm:block text-xs text-white/80 mt-1 max-w-md drop-shadow">
                        Hệ sơn gốc nước chuẩn OEM bảo toàn trọn vẹn hạt vân da và đường chỉ may zin nguyên bản.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column (Desktop) / Top (Mobile): Copy & 4 Reasons */}
          <div className="lg:col-span-6 order-1 lg:order-2 min-w-0 space-y-4 sm:space-y-6">
            <Reveal variant="fade-up">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-revox-light border border-revox-neutral-border text-[11px] sm:text-xs font-bold text-revox-red sm:text-revox-dark uppercase tracking-wider font-heading">
                <Palette className="w-3.5 h-3.5 text-revox-red" />
                <span>Giá trị thực tiễn</span>
              </div>
            </Reveal>

            <Reveal variant="fade-up" delay={100}>
              <h2 className="font-heading text-[24px] sm:text-3xl lg:text-4xl font-extrabold text-revox-dark tracking-tight leading-snug sm:leading-tight">
                Tại sao nên đổi màu nội thất ô tô?
              </h2>
            </Reveal>

            <Reveal variant="fade-up" delay={200}>
              <p className="sm:hidden text-[14px] text-revox-neutral-dark leading-relaxed font-normal">
                Làm mới diện mạo, phục hồi chất liệu và tạo phong cách riêng cho xế yêu.
              </p>
              <p className="hidden sm:block text-base text-revox-neutral-dark leading-relaxed font-normal">
                Giải pháp làm mới và tái tạo diện mạo từng chi tiết nội thất xuống cấp mà không cần thay mới phụ tùng chính hãng đắt đỏ.
              </p>
            </Reveal>

            {/* Mobile-Only Compact 4 Reasons List */}
            <div className="sm:hidden space-y-2.5 pt-1">
              {mobileWhyReasons.map((item, index) => {
                const ItemIcon = item.icon;
                return (
                  <Reveal key={item.id} variant="fade-up" delay={250 + index * 50}>
                    <div className="flex items-center gap-3.5 px-3.5 py-3 rounded-2xl bg-[#F8F9FA] border border-revox-neutral-border/50">
                      <div className="w-10 h-10 rounded-full bg-revox-red/10 text-revox-red flex items-center justify-center shrink-0">
                        <ItemIcon className="w-[18px] h-[18px] stroke-[2]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-heading text-[14px] font-extrabold text-revox-dark leading-snug tracking-tight">
                          {item.title}
                        </h4>
                        <p className="text-[12.5px] text-revox-neutral-dark mt-0.5 leading-snug font-normal">
                          {item.desc}
                        </p>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-revox-red/75 shrink-0 stroke-[1.8]" />
                    </div>
                  </Reveal>
                );
              })}
            </div>

            {/* Desktop 4 Reasons List (100% preserved) */}
            <div className="hidden sm:block space-y-2.5 pt-1">
              {whyRecolorReasons.map((item, index) => (
                <Reveal key={item.id} variant="fade-up" delay={250 + index * 50}>
                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-revox-light hover:bg-white hover:shadow-card hover:border-revox-red/30 transition-all border border-revox-neutral-border/60 group">
                    <div className="w-5 h-5 rounded-full bg-revox-red/10 text-revox-red flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-revox-red group-hover:text-white transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <div>
                      <h4 className="font-heading text-sm font-bold text-revox-dark group-hover:text-revox-red transition-colors tracking-tight">
                        {item.title}
                      </h4>
                      <p className="text-xs text-revox-neutral-dark mt-0.5 leading-relaxed font-normal">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal variant="fade-up" delay={500} className="hidden sm:block">
              <div className="pt-2 flex items-center gap-4">
                <Link
                  to="/giai-phap"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white bg-revox-red hover:bg-revox-red-hover shadow-red-glow hover:shadow-lg transition-all"
                >
                  <span>Tìm hiểu giải pháp REVOX</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>

          </div>

        </div>
      </div>
    </section>
  );
};

