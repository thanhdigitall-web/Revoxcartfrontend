import React from 'react';
import { Droplets, Sparkles, ShieldCheck, SunMedium, Activity, Check } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Reveal, StaggerContainer } from '../../../components/common/Reveal';

const mobileStandardCards = [
  { num: '01', title: 'Sơn da gốc nước', desc: 'Ít mùi, an toàn khoang xe.' },
  { num: '02', title: 'Giữ mềm & vân da', desc: 'Đàn hồi, không chai cứng.' },
  { num: '03', title: 'Bám chắc mọi nhựa', desc: 'Chuyên dụng PP, ABS, POM.' },
  { num: '04', title: 'Bền màu & ma sát', desc: 'Hoàn thiện mịn mờ chuẩn zin.' },
];

export const ProductHighlights = () => {
  const highlights = [
    {
      icon: Droplets,
      title: "Hệ sơn da gốc nước an toàn, ít mùi",
      desc: "Hạn chế mùi khó chịu trong khoang cabin kín, thân thiện với kỹ thuật viên thi công trực tiếp và an toàn cho người sử dụng xe hằng ngày."
    },
    {
      icon: Activity,
      title: "Màng sơn dẻo dai, giữ nguyên vân và độ mềm của da",
      desc: "Đàn hồi tự nhiên theo chuyển động của đệm ghế khi ngồi, không gây chai cứng, bết dính hay nứt gãy trên các bề mặt da thật và da công nghiệp."
    },
    {
      icon: ShieldCheck,
      title: "Bám dính tốt trên nhiều mã nhựa nội thất",
      desc: "Kết hợp hệ sơn nhựa và lót tăng bám chuyên biệt cho PP, ABS, POM, PA6 — giúp phục hồi táp-lô, táp-pi cửa trầy xước và xử lý nhựa chảy dính hiệu quả."
    },
    {
      icon: SunMedium,
      title: "Bền màu, chịu ma sát tốt khi sử dụng hằng ngày",
      desc: "Giữ bề mặt mịn mờ tự nhiên như nguyên bản, hạn chế bạc màu khi đỗ xe ngoài nắng và chịu ma sát tốt tại vô lăng, má ghế, bệ tỳ tay."
    },
    {
      icon: Sparkles,
      title: "Hệ vật tư đồng bộ, dễ triển khai tại garage",
      desc: "Đầy đủ theo từng bước từ làm sạch, bả vá phục hồi, tăng bám, sơn màu đến lớp phủ bảo vệ — giúp thợ dễ thao tác và kiểm soát chất lượng ổn định."
    }
  ];

  return (
    <section className="py-10 sm:py-20 lg:py-28 bg-[#F4F5F7] relative overflow-hidden border-t border-b border-revox-neutral-border/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Mobile-Only 5 Standards Bento Layout (< 640px) */}
        <div className="sm:hidden space-y-4">
          <Reveal variant="fade-up">
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-revox-red/10 text-[11px] font-bold uppercase tracking-[0.12em] text-revox-red font-heading">
                ƯU ĐIỂM HỆ SƠN REVOX
              </span>
              <h2 className="mt-2.5 font-heading text-[22px] font-extrabold text-revox-dark tracking-tight leading-snug [text-wrap:normal]">
                5 ưu điểm nổi bật của hệ sơn REVOX
              </h2>
            </div>
          </Reveal>

          <Reveal variant="fade-up" delay={100}>
            <div className="rounded-[22px] overflow-hidden shadow-md ring-1 ring-black/5 aspect-[4/3.8] bg-revox-dark">
              <img
                src="/images/home/tech-rd-lab.jpg"
                alt="Kiểm nghiệm độ đàn hồi và công thức sơn gốc nước Polyurethane REVOX trên da Nappa chuẩn OEM"
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/images/home/finish3-640.webp';
                }}
              />
            </div>
          </Reveal>

          <Reveal variant="fade-up" delay={160} className="!mt-2">
            <div className="grid grid-cols-2 gap-2">
              {mobileStandardCards.map((card) => (
                <div
                  key={card.num}
                  className="bg-white rounded-2xl border border-revox-neutral-border/70 shadow-sm p-3.5 flex flex-col justify-start"
                >
                  <span className="font-heading text-[19px] font-bold text-revox-red leading-none">
                    {card.num}
                  </span>
                  <div className="mt-2">
                    <h4 className="font-sans text-[13.5px] font-semibold text-revox-dark leading-snug">
                      {card.title}
                    </h4>
                    <p className="text-[12px] text-revox-neutral-dark mt-0.5 leading-snug">
                      {card.desc}
                    </p>
                  </div>
                </div>
              ))}

              {/* Card 05: Full-Width Graphite Gray Anchor Card */}
              <div className="col-span-2 rounded-2xl bg-[#4B525E] text-white p-3.5 shadow-sm border border-white/10">
                <span className="font-heading text-[19px] font-bold text-[#FF4B52] leading-none">
                  05
                </span>
                <h4 className="font-sans text-[14px] font-semibold text-white mt-2 leading-snug">
                  Vật tư đồng bộ, dễ thi công
                </h4>
                <p className="text-[12px] text-white/85 mt-0.5 leading-relaxed">
                  Đầy đủ từ làm sạch, tăng bám, sơn màu đến phủ bảo vệ cho garage và kỹ thuật viên.
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Desktop Layout (>= 640px) — 100% preserved */}
        <div className="hidden sm:grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column (5 cols): Product & Material Visuals */}
          <div className="lg:col-span-5 space-y-4">
            <Reveal variant="fade-right" duration={800}>
              <div className="relative rounded-3xl overflow-hidden shadow-card border border-revox-neutral-border aspect-[4/5] bg-revox-dark">
                <img
                  src="/images/home/tech-rd-lab.jpg"
                  alt="Kiểm nghiệm độ đàn hồi và công thức sơn gốc nước Polyurethane REVOX trên da Nappa chuẩn OEM"
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/home/finish3-640.webp';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-revox-dark/80 via-transparent to-transparent" />

                {/* Floating specs badge */}
                <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-white/40 shadow-lg text-revox-dark">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-revox-red uppercase tracking-wider font-heading">
                      Hệ Sơn Nội Thất REVOX
                    </span>
                    <span className="text-[11px] font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full font-heading">
                      Đồng bộ
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-revox-neutral-border/60">
                    <div>
                      <span className="text-revox-neutral-dark block text-[10px]">Bề mặt ứng dụng:</span>
                      <strong className="text-revox-dark font-black font-heading">Da · Nhựa · Nỉ</strong>
                    </div>
                    <div>
                      <span className="text-revox-neutral-dark block text-[10px]">Độ hoàn thiện:</span>
                      <strong className="text-revox-dark font-black font-heading">Bền màu &amp; Chuẩn zin</strong>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column (7 cols): List of advantages with icons */}
          <div className="lg:col-span-7 space-y-6">
            <Reveal variant="fade-left" delay={100}>
              <Badge variant="primary" className="mb-3">
                ƯU ĐIỂM HỆ SƠN REVOX
              </Badge>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-revox-dark tracking-tight leading-tight">
                Giải Pháp Sơn Nội Thất Tối Ưu Cho Từng Bề Mặt Vật Liệu
              </h2>
              <p className="mt-3 text-base sm:text-lg text-revox-neutral-dark leading-relaxed font-normal">
                Hệ sản phẩm REVOX được phát triển chuyên biệt cho từng bề mặt da, nhựa và nỉ nội thất ô tô — đáp ứng yêu cầu thi công thực tế tại garage và detailing studio.
              </p>
            </Reveal>

            {/* Advantages List */}
            <StaggerContainer staggerDelay={120} className="space-y-4 pt-2">
              {highlights.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={index}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-revox-neutral-border hover:border-revox-red/40 hover:shadow-card transition-all duration-200"
                  >
                    <div className="w-10 h-10 rounded-xl bg-revox-red-light text-revox-red flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-heading text-sm sm:text-[15px] font-bold text-revox-dark tracking-tight">
                        {item.title}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-revox-neutral-dark mt-1 leading-relaxed font-normal">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </StaggerContainer>

          </div>

        </div>
      </div>
    </section>
  );
};
