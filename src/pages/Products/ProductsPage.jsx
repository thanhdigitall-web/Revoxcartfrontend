import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useSearchParams, useOutletContext, Link } from 'react-router-dom';
import { Search, Sparkles, Droplets, ShieldCheck, ArrowRight, RotateCcw } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Badge } from '../../components/common/Badge';
import { ProductCard } from '../../components/common/ProductCard';
import { useProducts } from '../../hooks/useProducts';
import { getCategorySlug, resolveCategoryFromUrl } from '../../services/apiService';
import { Reveal, StaggerContainer } from '../../components/common/Reveal';
import { PlasticProcessGuides } from './components/PlasticProcessGuides';
import { LeatherProcessGuides } from './components/LeatherProcessGuides';
import { FeltProcessGuide } from './components/FeltProcessGuide';

export const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { onOpenConsultation } = useOutletContext();
  const catalogTopRef = useRef(null);
  const { products, categories: productCategories } = useProducts();

  const rawCatParam = searchParams.get('cat');
  const currentCategory = resolveCategoryFromUrl(rawCatParam);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (rawCatParam && currentCategory !== 'all') {
      const canonicalSlug = getCategorySlug(currentCategory);
      if (rawCatParam !== canonicalSlug) {
        setSearchParams({ cat: canonicalSlug }, { replace: true });
      }
    }
  }, [rawCatParam, currentCategory, setSearchParams]);

  const handleCategoryChange = (catId) => {
    if (catId === 'all') {
      searchParams.delete('cat');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ cat: getCategorySlug(catId) });
    }

    // If user is scrolled down into the product grid, bring them cleanly back to top of catalog
    if (catalogTopRef.current) {
      const rect = catalogTopRef.current.getBoundingClientRect();
      if (rect.top < 80) {
        const y = window.scrollY + rect.top - 90;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchCat = currentCategory === 'all' || product.category === currentCategory;
      
      const q = searchQuery.toLowerCase().trim();
      const name = (product.name || '').toLowerCase();
      const code = (product.code || '').toLowerCase();
      const desc = (product.summary || product.description || product.shortDesc || '').toLowerCase();
      const surface = (product.surfaceType || '').toLowerCase();

      const matchSearch = !q || name.includes(q) || code.includes(q) || desc.includes(q) || surface.includes(q);

      return matchCat && matchSearch;
    });
  }, [products, currentCategory, searchQuery]);

  return (
    <div className="animate-fade-in pb-20">
      
      {/* 1. Page Hero */}
      <section className="bg-gradient-to-b from-revox-light/70 to-white pt-2 pb-5 sm:py-14 border-b border-revox-neutral-border/60 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Sản phẩm' }]} className="mb-2 sm:mb-6" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-8 lg:gap-12 items-center mt-0 sm:mt-2">
            {/* Left Column: Title, Description & Quick Highlights */}
            <Reveal variant="fade-left" duration={850} className="lg:col-span-6 space-y-2 sm:space-y-5">
              <div>
                <Badge variant="primary" className="mb-1.5 sm:mb-3">
                  REVOX CATALOGUE
                </Badge>
                <h1 className="text-[24px] sm:text-4xl lg:text-5xl font-black text-revox-dark tracking-tight leading-tight">
                  <span className="block">Sơn & vật tư</span>
                  <span className="block text-revox-red mt-0.5 sm:mt-2.5">phục hồi nội thất</span>
                </h1>
                <p className="hidden sm:block mt-4 text-lg text-revox-neutral-dark leading-relaxed">
                  Danh mục 36 sản phẩm chuyên dụng cho da, nhựa và nỉ nội thất ô tô: từ dung dịch làm sạch dịu nhẹ, keo bả vá nứt, lót tăng bám tới hệ sơn màu và lớp phủ mờ bảo vệ hoàn thiện.
                </p>
              </div>

              {/* Compact Key Highlights (Desktop only — hidden on mobile) */}
              <div className="hidden sm:flex flex-wrap gap-2.5 pt-1">
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-revox-neutral-border shadow-sm text-xs font-semibold text-revox-dark">
                  <Sparkles className="w-4 h-4 text-revox-red" />
                  <span>36 mã chuẩn OEM</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-revox-neutral-border shadow-sm text-xs font-semibold text-revox-dark">
                  <Droplets className="w-4 h-4 text-revox-red" />
                  <span>Hệ gốc nước an toàn</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-revox-neutral-border shadow-sm text-xs font-semibold text-revox-dark">
                  <ShieldCheck className="w-4 h-4 text-revox-red" />
                  <span>Đầy đủ tài liệu SDS</span>
                </div>
              </div>
            </Reveal>

            {/* Right Column: Visual Showcase of REVOX Product Ecosystem */}
            <Reveal variant="fade-right" delay={100} duration={850} className="lg:col-span-6 -mx-3 sm:mx-0">
              <div className="relative rounded-none sm:rounded-3xl overflow-hidden shadow-xl border border-revox-neutral-border bg-revox-dark aspect-[16/10] group">
                <img
                  src="/images/solutions/supplies-distribution.jpg"
                  alt="Hệ sinh thái sơn da, sơn nhựa và vật tư phục hồi nội thất ô tô REVOX"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />

                {/* Bottom Quick CTA */}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenConsultation && onOpenConsultation()}
                    className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-revox-red hover:bg-revox-red-hover text-white text-xs font-bold shadow-red-glow transition-all shrink-0 cursor-pointer"
                  >
                    <span>Tư vấn chọn mã</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <section ref={catalogTopRef} className="pb-12 bg-white">
        {/* 2. Sticky Category Nav Tabs */}
        <div className="sticky top-[68px] sm:top-[82px] z-30 bg-white/95 backdrop-blur-md border-b border-revox-neutral-border/80 shadow-[0_6px_20px_-10px_rgba(15,23,42,0.12)]">
          <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 py-2 sm:py-3.5">
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
              {productCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-[12px] sm:text-sm font-bold whitespace-nowrap transition-all duration-200 border cursor-pointer shrink-0 ${
                    currentCategory === cat.id
                      ? 'bg-revox-red text-white border-revox-red shadow-red-glow'
                      : 'bg-revox-light text-revox-dark border-revox-neutral-border hover:bg-revox-neutral-border/60'
                  }`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-8">
          {/* 3. Search & Filter Bar */}
          <Reveal variant="fade-up" delay={200}>
            <div className="bg-transparent sm:bg-revox-light p-0 sm:p-4 rounded-none sm:rounded-2xl border-0 sm:border sm:border-revox-neutral-border mb-3 sm:mb-10 flex flex-col md:flex-row items-center justify-between gap-2.5 sm:gap-4">
              
              {/* Search Input */}
              <div className="relative w-full md:max-w-md">
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-revox-neutral-dark absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm mã sản phẩm (VPL, DL-1, 403D...), tên..."
                  className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 rounded-xl bg-revox-light/70 sm:bg-white border border-revox-neutral-border !text-[13px] sm:!text-sm placeholder:text-[12.5px] sm:placeholder:text-sm focus:outline-none focus:bg-white focus:border-revox-red transition-colors"
                />
              </div>

              {/* Results count & reset (Desktop only — hidden on mobile) */}
              <div className="hidden sm:flex text-xs text-revox-neutral-dark items-center justify-between w-full md:w-auto gap-3">
                <span>Hiển thị <strong>{filteredProducts.length}</strong> sản phẩm</span>
                {(searchQuery || currentCategory !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      handleCategoryChange('all');
                    }}
                    className="flex items-center gap-1 text-revox-red hover:underline font-semibold"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Đặt lại</span>
                  </button>
                )}
              </div>

            </div>
          </Reveal>

          {/* 4. Products Grid */}
          {filteredProducts.length > 0 ? (
            <StaggerContainer
              key={currentCategory}
              staggerDelay={60}
              className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6 mb-12 sm:mb-16"
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenQuote={() => onOpenConsultation(product)}
                />
              ))}
            </StaggerContainer>
          ) : (
            <div className="py-20 text-center bg-revox-light rounded-3xl border border-revox-neutral-border my-8 space-y-3">
              <div className="w-12 h-12 rounded-full bg-white text-revox-red flex items-center justify-center mx-auto shadow-sm">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-revox-dark">
                {products.length === 0 ? 'Danh mục sản phẩm đang được cập nhật' : 'Không tìm thấy sản phẩm phù hợp'}
              </h3>
              <p className="text-xs text-revox-neutral-dark max-w-md mx-auto">
                {products.length === 0
                  ? 'Hiện chưa có sản phẩm nào được đăng tải. Vui lòng thêm sản phẩm trong trang Quản trị (/admin) hoặc liên hệ hotline 079 539 7519.'
                  : 'Quý khách vui lòng thử tìm kiếm bằng mã code hoặc liên hệ hotline 079 539 7519 để được hỗ trợ.'}
              </p>
            </div>
          )}

          {/* 4.5. Quy trình sơn nhựa VPL & TPL (Chỉ hiển thị khi đang chọn Sơn nhựa nội thất) */}
          {currentCategory === 'plastic' && (
            <PlasticProcessGuides products={products} />
          )}

          {/* 4.6. Quy trình phục hồi màu da & sửa khuyết vân (Chỉ hiển thị khi đang chọn Phục hồi da nội thất) */}
          {currentCategory === 'leather' && (
            <LeatherProcessGuides products={products} />
          )}

          {/* 4.7. Quy trình phục hồi nỉ (Chỉ hiển thị khi đang chọn Phục hồi nỉ) */}
          {currentCategory === 'felt' && (
            <FeltProcessGuide products={products} />
          )}

          {/* 5. Banner giới thiệu giải pháp sản phẩm */}
          <Reveal variant="fade-up" delay={200}>
            <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-revox-dark via-revox-dark-surface to-revox-dark text-white p-5 sm:p-12 border border-white/10 shadow-dark-glow mb-8 sm:mb-12 flex flex-col lg:flex-row items-center justify-between gap-5 sm:gap-8">
              <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
                <span className="text-[11px] sm:text-xs font-bold text-revox-red uppercase tracking-wider">
                  HỆ THỐNG VẬT TƯ ĐỒNG BỘ
                </span>
                <h3 className="text-[19px] sm:text-3xl font-extrabold leading-snug sm:leading-tight">
                  Tư Vấn Đúng Sản Phẩm Cho Từng Bề Mặt
                </h3>
                <p className="text-[12.5px] sm:text-sm text-revox-neutral leading-relaxed">
                  Đội ngũ kỹ thuật REVOX hỗ trợ kiểm tra hình ảnh hiện trạng bề mặt (nhựa, da, nỉ) và lên danh mục vật tư chính xác theo định mức thi công của xưởng.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 shrink-0 w-full lg:w-auto">
                <a
                  href="tel:0867626468"
                  className="w-full sm:w-auto text-center px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-[12px] sm:text-xs font-bold text-revox-dark bg-white hover:bg-revox-light transition-colors shadow-md font-mono"
                >
                  Hotline: 0867.626.468
                </a>
                <button
                  type="button"
                  onClick={() => onOpenConsultation()}
                  className="w-full sm:w-auto text-center px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-[12px] sm:text-xs font-bold text-white bg-revox-red hover:bg-revox-red-hover transition-colors shadow-red-glow"
                >
                  Nhận tư vấn kỹ thuật
                </button>
              </div>
            </div>
          </Reveal>

        </div>
      </section>

    </div>
  );
};
