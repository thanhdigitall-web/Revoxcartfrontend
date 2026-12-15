import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ArrowRight, ShieldCheck, Award, Sparkles, CheckCircle2 } from 'lucide-react';
import { companyInfo } from '../data/companyInfo';
import { apiService } from '../services/apiService';
import { RevoxLogo } from '../components/common/RevoxLogo';
import { DarkParticleNetwork } from '../components/common/DarkParticleNetwork';

export const Footer = ({ onOpenConsultation }) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setIsLoading(true);
    try {
      const res = await apiService.subscribeNewsletter(newsletterEmail);
      setNewsletterMsg(res.message || 'Đăng ký nhận tài liệu thành công!');
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterMsg('Đã có lỗi xảy ra. Vui lòng thử lại!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <footer className="bg-[#09090B] text-white pt-8 pb-6 sm:pt-10 sm:pb-8 border-t border-white/10 relative overflow-hidden">
      {/* Subtle faint square grid pattern */}
      <div className="absolute inset-0 bg-tech-grid-dark opacity-70 pointer-events-none" />
      {/* Animated constellation dots & connecting lines */}
      <DarkParticleNetwork density="normal" maxDistance={140} opacity={0.9} />
      {/* Subtle REVOX crimson ambient glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-revox-red/10 rounded-full blur-3xl pointer-events-none" />

      {/* Mobile-Only Compact Luxury Footer (< 640px) */}
      <div className="sm:hidden relative z-10 px-4 space-y-5">
        {/* Brand + Slogan */}
        <div className="space-y-2">
          <Link to="/" className="inline-block" title="REVOX Việt Nam">
            <RevoxLogo
              variant="white"
              className="h-7 w-auto"
              showTagline={true}
              taglineClassName="text-[9.5px] uppercase tracking-[0.18em] text-white/55 font-medium mt-0.5"
            />
          </Link>
          <p className="text-[12px] text-white/70 leading-relaxed pr-10">
            {companyInfo.slogan}
          </p>
        </div>

        {/* Compact Contact Info Card */}
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 space-y-3 text-[12px] text-white/80">
          {companyInfo.branches.map((branch, idx) => (
            <div key={branch.id} className={idx > 0 ? 'pt-2.5 border-t border-white/10 space-y-1' : 'space-y-1'}>
              <a href={`tel:${branch.hotlineTel}`} className="flex items-center gap-2 font-bold text-white hover:text-revox-red transition-colors">
                <Phone className="w-3.5 h-3.5 text-revox-red shrink-0" />
                <span>{branch.hotline}</span>
              </a>
              <div className="flex items-start gap-2 text-white/70 text-[11.5px]">
                <MapPin className="w-3.5 h-3.5 text-revox-red shrink-0 mt-0.5" />
                <span className="leading-snug">{branch.address}</span>
              </div>
            </div>
          ))}
          <a href={`mailto:${companyInfo.email}`} className="flex items-center gap-2 pt-2 border-t border-white/10 text-white/75">
            <Mail className="w-3.5 h-3.5 text-revox-red shrink-0" />
            <span className="truncate">{companyInfo.email}</span>
          </a>
        </div>

        {/* Compact 2-Column Navigation Links */}
        <div className="grid grid-cols-2 gap-5 pt-1">
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/90 mb-2.5 pb-1.5 border-b border-white/10 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-revox-red rounded-full" />
              Sản phẩm
            </h4>
            <ul className="space-y-2 text-[12.5px] text-white/70">
              <li>
                <Link to="/san-pham?cat=son-nhua-noi-that" className="hover:text-white transition-colors">
                  Sơn nhựa nội thất
                </Link>
              </li>
              <li>
                <Link to="/san-pham?cat=phuc-hoi-da-noi-that" className="hover:text-white transition-colors">
                  Phục hồi da nội thất
                </Link>
              </li>
              <li>
                <Link to="/san-pham?cat=phuc-hoi-ni" className="hover:text-white transition-colors">
                  Phục hồi nỉ
                </Link>
              </li>
              <li>
                <Link to="/san-pham?cat=dung-cu-thi-cong" className="hover:text-white transition-colors">
                  Dụng cụ thi công
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/90 mb-2.5 pb-1.5 border-b border-white/10 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-revox-red rounded-full" />
              Khám phá
            </h4>
            <ul className="space-y-2 text-[12.5px] text-white/70">
              <li>
                <Link to="/gioi-thieu" className="hover:text-white transition-colors">
                  Về chúng tôi
                </Link>
              </li>
              <li>
                <Link to="/giai-phap" className="hover:text-white transition-colors">
                  Giải pháp &amp; dịch vụ
                </Link>
              </li>
              <li>
                <Link to="/kien-thuc" className="hover:text-white transition-colors">
                  Blog &amp; kỹ thuật
                </Link>
              </li>
              <li>
                <Link to="/lien-he" className="hover:text-white transition-colors">
                  Liên hệ tư vấn
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Compact Newsletter Strip */}
        <div className="rounded-2xl bg-[#141418] border border-white/10 p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-revox-red uppercase tracking-wider">
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>Nhận catalogue &amp; bảng màu 2026</span>
          </div>
          <form onSubmit={handleNewsletterSubmit} className="space-y-1.5">
            <div className="flex gap-2">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Nhập email nhận tài liệu..."
                required
                className="min-w-0 flex-1 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-[13px] text-white placeholder:text-white/45 focus:outline-none focus:border-revox-red transition-colors"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-3.5 py-2 rounded-xl bg-revox-red hover:bg-revox-red-hover text-white text-[12px] font-bold transition-colors flex items-center gap-1 shadow-red-glow shrink-0 disabled:opacity-70 cursor-pointer"
              >
                <span>{isLoading ? '...' : 'Gửi'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {newsletterMsg && (
              <p className="text-[11.5px] text-green-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{newsletterMsg}</span>
              </p>
            )}
          </form>
        </div>

        {/* Social Links + Copyright */}
        <div className="pt-3 border-t border-white/10 flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-2">
            <a
              href={companyInfo.socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-revox-red flex items-center justify-center text-white transition-colors text-xs font-bold"
              aria-label="Facebook REVOX"
            >
              f
            </a>
            <a
              href={companyInfo.socials.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-revox-red flex items-center justify-center text-white transition-colors"
              aria-label="TikTok REVOX"
              title="TikTok REVOX"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
              </svg>
            </a>
            <a
              href={companyInfo.socials.zalo}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 h-8 rounded-lg bg-white/10 hover:bg-revox-red flex items-center justify-center text-white transition-colors text-xs font-bold"
              aria-label="Zalo REVOX"
            >
              Zalo
            </a>
          </div>

          <p className="text-[11px] text-white/50">
            © 2026 REVOX · Bảo lưu mọi quyền bởi{' '}
            <a
              href="https://latio.vn/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/85 hover:text-revox-red font-semibold transition-colors"
            >
              Latio
            </a>
            .
          </p>
        </div>
      </div>

      {/* Desktop Footer (>= 640px) — 100% preserved */}
      <div className="hidden sm:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Newsletter bar - Compact & Sleek */}
        <div className="bg-[#141417] p-4 sm:p-5 rounded-2xl border border-white/10 mb-8 flex flex-col lg:flex-row items-center justify-between gap-4 shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
          <div className="max-w-xl text-center lg:text-left">
            <span className="text-[11px] font-bold text-revox-red uppercase tracking-widest inline-flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3 h-3" />
              Catalogue & Tài liệu kỹ thuật REVOX
            </span>
            <h3 className="text-base sm:text-lg font-bold text-white">
              Đăng ký nhận catalogue & tài liệu kỹ thuật REVOX
            </h3>
            <p className="text-xs text-revox-neutral mt-0.5">
              Cập nhật đầy đủ danh mục sơn da, sơn nhựa, sơn nỉ, vật tư phụ trợ và quy trình thi công chuẩn cho garage.
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} className="w-full lg:w-auto flex-1 max-w-md">
            <div className="flex gap-2">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Nhập email của bạn..."
                required
                className="flex-1 bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-revox-neutral focus:outline-none focus:border-revox-red transition-colors"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2.5 rounded-xl bg-revox-red hover:bg-revox-red-hover text-white text-xs sm:text-sm font-bold transition-colors flex items-center gap-1.5 shadow-red-glow shrink-0 disabled:opacity-70 cursor-pointer"
              >
                <span>{isLoading ? 'Đang gửi...' : 'Đăng ký'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {newsletterMsg && (
              <p className="text-xs text-green-400 mt-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {newsletterMsg}
              </p>
            )}
          </form>
        </div>

        {/* Main 5-Column Grid - Compact Gaps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6 mb-8">
          {/* Column 1: Brand & Slogan */}
          <div className="lg:col-span-2 space-y-3">
            <Link to="/" className="inline-block" title="REVOX Việt Nam">
              <RevoxLogo
                variant="white"
                className="h-8 w-auto"
                showTagline={true}
                taglineClassName="text-[10px] uppercase tracking-widest text-revox-neutral font-medium mt-0.5"
              />
            </Link>

            <p className="text-xs sm:text-sm text-revox-neutral leading-relaxed max-w-sm">
              {companyInfo.slogan}
            </p>

            <div className="pt-1 text-xs text-revox-neutral space-y-2.5">
              {companyInfo.branches.map((branch) => (
                <div key={branch.id} className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-revox-red shrink-0" />
                    <a href={`tel:${branch.hotlineTel}`} className="text-white hover:text-revox-red font-bold transition-colors">
                      {branch.hotline}
                    </a>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-revox-red shrink-0 mt-0.5" />
                    <span className="leading-snug">{branch.address}</span>
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-2 pt-0.5">
                <Mail className="w-3.5 h-3.5 text-revox-red shrink-0" />
                <a href={`mailto:${companyInfo.email}`} className="hover:text-white">
                  {companyInfo.email}
                </a>
              </div>
            </div>

            {/* Social media links */}
            <div className="pt-1 flex items-center gap-2">
              <a
                href={companyInfo.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-revox-red flex items-center justify-center text-white transition-colors text-xs font-bold"
                aria-label="Facebook REVOX"
              >
                f
              </a>
              <a
                href={companyInfo.socials.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-revox-red flex items-center justify-center text-white transition-colors"
                aria-label="TikTok REVOX"
                title="TikTok REVOX"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
              <a
                href={companyInfo.socials.zalo}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 h-8 rounded-lg bg-white/10 hover:bg-revox-red flex items-center justify-center text-white transition-colors text-xs font-bold"
                aria-label="Zalo REVOX"
              >
                Zalo
              </a>
            </div>
          </div>

          {/* Column 2: Sản phẩm */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3 pb-1.5 border-b border-white/10 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-revox-red rounded-full" />
              Sản phẩm
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-revox-neutral">
              <li>
                <Link to="/san-pham?cat=son-nhua-noi-that" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Sơn nhựa nội thất
                </Link>
              </li>
              <li>
                <Link to="/san-pham?cat=phuc-hoi-da-noi-that" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Phục hồi da nội thất
                </Link>
              </li>
              <li>
                <Link to="/san-pham?cat=phuc-hoi-ni" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Phục hồi nỉ
                </Link>
              </li>
              <li>
                <Link to="/san-pham?cat=dung-cu-thi-cong" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Dụng cụ thi công
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Giải pháp */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3 pb-1.5 border-b border-white/10 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-revox-red rounded-full" />
              Giải pháp
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-revox-neutral">
              <li>
                <Link to="/giai-phap#phuc-hoi-da" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Phục hồi da nội thất ô tô
                </Link>
              </li>
              <li>
                <Link to="/giai-phap#gia-cong-son" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Dịch vụ sơn cho Garage
                </Link>
              </li>
              <li>
                <Link to="/giai-phap#phan-phoi-vat-tu" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Phân phối vật tư
                </Link>
              </li>
              <li>
                <Link to="/giai-phap#dao-tao" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Đào tạo thực hành 3 tháng
                </Link>
              </li>
              <li>
                <Link to="/giai-phap#doi-mau" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Đổi màu nội thất ô tô
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Hỗ trợ & Chính sách */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3 pb-1.5 border-b border-white/10 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-revox-red rounded-full" />
              Hỗ trợ & Pháp lý
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-revox-neutral">
              <li>
                <Link to="/du-an" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Dự án thực tế
                </Link>
              </li>
              <li>
                <Link to="/kien-thuc" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Kiến thức & tài liệu
                </Link>
              </li>
              <li>
                <Link to="/lien-he" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Liên hệ tư vấn
                </Link>
              </li>
              <li>
                <Link to="/lien-he" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Chính sách bảo hành & đổi trả
                </Link>
              </li>
              <li>
                <Link to="/lien-he" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  Chính sách bảo mật
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright & Bottom Bar - Compact */}
        <div className="pt-5 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-xs text-revox-neutral gap-3">
          <p>
            © 2026 Tất cả các quyền được bảo lưu bởi{' '}
            <a
              href="https://latio.vn/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-revox-red font-semibold transition-colors"
            >
              Latio
            </a>
            .
          </p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a href={`tel:${companyInfo.hotlineTel}`} className="hover:text-white font-semibold">
              {companyInfo.hotline}
            </a>
            <span>·</span>
            <a href={`tel:${companyInfo.hotlineSecondaryTel}`} className="hover:text-white font-semibold">
              {companyInfo.hotlineSecondary}
            </a>
            <span>·</span>
            <a href={`mailto:${companyInfo.email}`} className="hover:text-white">
              {companyInfo.email}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
