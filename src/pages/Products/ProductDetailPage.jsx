import React, { useState, useEffect } from 'react';
import { useParams, Link, useOutletContext, useNavigate } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Badge } from '../../components/common/Badge';
import { ColorSwatchSelector } from '../../components/common/ColorSwatchSelector';
import { ProductCard } from '../../components/common/ProductCard';
import { Reveal, StaggerContainer } from '../../components/common/Reveal';
import { DarkParticleNetwork } from '../../components/common/DarkParticleNetwork';
import { 
  FileText, 
  ArrowRight, 
  PhoneCall, 
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  Plus,
  Minus,
  Check
} from 'lucide-react';
import { companyInfo } from '../../data/companyInfo';
import { useCart } from '../../context/CartContext';
import { findProductByParam, getProductSlug, getCategorySlug } from '../../services/apiService';

const NON_COLOR_KEYWORDS = [
  'vệ sinh',
  'tẩy',
  'làm sạch',
  'dung môi',
  'pha sơn',
  'súng',
  'cốc',
  'bàn chải',
  'nhám',
  'băng keo',
  'khăn',
  'dụng cụ',
  'lót',
  'tăng bám',
  'primer',
  'phủ bóng',
  'phủ mờ',
  'phủ bảo vệ',
  'topcoat',
  'top coat',
  'clear coat',
  'đóng rắn',
  'xúc tác',
  'hardener',
  'keo',
  'bả ',
  'bả vá',
  'filler',
  'dưỡng',
  'tạo vân',
  'chất phụ trợ',
];

const isColorPaintProduct = (product) => {
  if (!product) return false;
  if (typeof product.hasColorPalette === 'boolean') return product.hasColorPalette;
  if (typeof product.specifications?.hasColorPalette === 'boolean') {
    return product.specifications.hasColorPalette;
  }
  if (product.category === 'tools') return false;
  const name = String(product.name || '').normalize('NFC').toLowerCase().trim();
  const code = String(product.code || '').normalize('NFC').toLowerCase().trim();
  if (!name) return false;
  if (NON_COLOR_KEYWORDS.some((kw) => name.includes(kw))) return false;
  if (/\bsơn\b/.test(name) || name.startsWith('sơn ')) return true;
  if (code === 'vpl' || code === 'dl-1' || code === 'dl1') return true;
  return false;
};

const STATIC_PRODUCT_FEATURES = [
  'Công thức chuyên dụng chuẩn OEM cho nội thất ô tô',
  'Độ bám dính cao, giữ trọn vẹn vân da và bề mặt nguyên bản',
  'Độ bền màu cao, chịu ma sát và chống tia UV vượt trội',
  'Tương thích đồng bộ trong hệ quy trình kỹ thuật REVOX',
];

const formatVnd = (amount) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { onOpenConsultation } = useOutletContext();
  const { products } = useProducts();
  const { addItem } = useCart();

  const matchedProduct = findProductByParam(products, id);
  const product = matchedProduct || products[0];
  const canonicalSlug = getProductSlug(product);

  useEffect(() => {
    if (matchedProduct && canonicalSlug && id !== canonicalSlug) {
      navigate(`/san-pham/${canonicalSlug}`, { replace: true });
    }
  }, [matchedProduct, canonicalSlug, id, navigate]);
  const fallbackImage = '/images/products/home/revox-vpl-4kg-800.webp';
  const galleryImages = (() => {
    if (Array.isArray(product?.images) && product.images.length > 0) {
      return [...new Set(product.images.map((u) => String(u || '').trim()).filter(Boolean))];
    }
    const single = product?.imageUrl || product?.image;
    return single ? [single] : [fallbackImage];
  })();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const showColorSelector = isColorPaintProduct(product);

  useEffect(() => {
    setSelectedImageIdx(0);
    setSelectedColor(null);
    setQuantity(1);
    setJustAdded(false);
  }, [id, product?.id]);

  const handleAddToCart = (e) => {
    if (!product) return;
    addItem(product, {
      quantity,
      selectedColor: showColorSelector ? selectedColor : null,
      sourceEl: e?.currentTarget
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const safeImageIdx = selectedImageIdx < galleryImages.length ? selectedImageIdx : 0;
  const selectedImage = galleryImages[safeImageIdx] || fallbackImage;

  const handlePrevImage = () => {
    setSelectedImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleNextImage = () => {
    setSelectedImageIdx((prev) => (prev + 1) % galleryImages.length);
  };

  if (!product) {
    return (
      <div className="py-24 text-center space-y-4">
        <p className="text-sm font-bold text-revox-dark">Không tìm thấy thông tin sản phẩm.</p>
        <Link
          to="/san-pham"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-revox-red text-white text-xs font-bold"
        >
          Quay lại danh mục sản phẩm
        </Link>
      </div>
    );
  }

  const sameCategoryProducts = products.filter(
    (p) => p.id !== product.id && p.category === product.category
  );
  const otherCategoryProducts = products.filter(
    (p) => p.id !== product.id && p.category !== product.category
  );
  const otherProducts = [...sameCategoryProducts, ...otherCategoryProducts].slice(0, 12);
  const marqueeDuration = Math.max(24, otherProducts.length * 4.5);

  const rawSpecs = product.specifications || product.specs || {};
  const specEntries = (() => {
    const summaryText = String(rawSpecs.summary || '').trim();
    if (summaryText) {
      return summaryText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, idx) => {
          const colonIdx = line.indexOf(':');
          if (colonIdx > 0) {
            return {
              key: `line-${idx}`,
              label: line.slice(0, colonIdx).trim(),
              value: line.slice(colonIdx + 1).trim(),
            };
          }
          return { key: `line-${idx}`, label: '', value: line };
        });
    }
    return [
      { key: 'capacity', label: 'Quy cách', value: rawSpecs.capacity },
      { key: 'base', label: 'Ngoại quan', value: rawSpecs.base },
      { key: 'coverage', label: 'Mùi', value: rawSpecs.coverage },
      { key: 'cureTime', label: 'Bảo hành', value: rawSpecs.cureTime },
      { key: 'storage', label: 'Điều kiện bảo quản', value: rawSpecs.storage }
    ].filter((row) => String(row.value || '').trim().length > 0);
  })();

  const productNotes = String(rawSpecs.notes || product.notes || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const guide = Array.isArray(product.applicationGuide) && product.applicationGuide.length > 0
    ? product.applicationGuide.map((s) => String(s).trim()).filter(Boolean)
    : String(product.application || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

  const features = STATIC_PRODUCT_FEATURES;

  const fullDescription = (product.description || product.summary || '').trim();

  return (
    <div className="animate-fade-in pb-8 sm:pb-20">
      
      {/* Breadcrumb Header */}
      <section className="bg-gradient-to-b from-revox-light/60 to-white py-2.5 sm:py-3.5 border-b border-revox-neutral-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            className="mb-0"
            items={[
              { label: 'Sản phẩm', href: '/san-pham' },
              { label: product.categoryName || 'Danh mục', href: `/san-pham?cat=${getCategorySlug(product.category)}` },
              { label: product.name }
            ]}
          />
        </div>
      </section>

      {/* Main 2-Column Product Overview */}
      <section className="pt-3.5 pb-8 sm:pt-6 sm:pb-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-12">

            {/* Mobile / Tablet Only Header: Title, Code & Description ABOVE Product Image */}
            <div className="lg:hidden">
              <Reveal variant="fade-up" duration={600}>
                <span className="text-[10.5px] sm:text-xs font-bold uppercase tracking-wider text-revox-red bg-revox-red-light px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border border-revox-red/20 inline-block mb-2 sm:mb-3">
                  {product.categoryName}
                </span>

                <h1 className="font-heading-now-medium text-[20px] sm:text-3xl font-medium text-revox-dark leading-snug">
                  {(product.name || '').normalize('NFC')}
                </h1>

                {product.code && !String(product.code).normalize('NFC').toLowerCase().includes('theo mẫu cung cấp') && (
                  <p className="text-[12.5px] sm:text-sm font-mono font-bold text-revox-red mt-1">
                    Mã sản phẩm: {product.code}
                  </p>
                )}

                {Number(product.price) > 0 && (
                  <p className="text-[19px] sm:text-2xl font-mono font-black text-revox-red mt-2">
                    {formatVnd(Number(product.price))}
                  </p>
                )}

                <p className="text-[13.5px] sm:text-sm text-revox-neutral-dark leading-[1.6] sm:leading-relaxed mt-2.5">
                  {product.description || product.summary}
                </p>
              </Reveal>
            </div>
            
            {/* Left Column: Image Gallery (6 cols) */}
            <div className="lg:col-span-6 space-y-3 sm:space-y-4">
              <Reveal variant="fade-right" duration={800}>
                {/* Main Featured Image */}
                <div className="relative aspect-[4/3] rounded-2xl sm:rounded-3xl overflow-hidden bg-revox-light border border-revox-neutral-border shadow-card p-4 sm:p-6 flex items-center justify-center group">
                  <img
                    src={selectedImage}
                    alt={product.name}
                    className="w-full h-full object-contain transition-all duration-300"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = fallbackImage;
                    }}
                  />
                  {product.code && !String(product.code).normalize('NFC').toLowerCase().includes('theo mẫu cung cấp') && (
                    <div className="absolute top-3 left-3 sm:top-4 sm:left-4">
                      <span className="bg-revox-red text-white text-[11px] sm:text-xs font-black px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl uppercase tracking-wider shadow-sm font-mono">
                        {product.code}
                      </span>
                    </div>
                  )}

                  {galleryImages.length > 1 && (
                    <>
                      <span className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-white text-[11px] font-bold">
                        {safeImageIdx + 1} / {galleryImages.length}
                      </span>

                      <button
                        type="button"
                        onClick={handlePrevImage}
                        aria-label="Ảnh trước"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-revox-red hover:text-white text-revox-dark border border-revox-neutral-border shadow-md flex items-center justify-center transition cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={handleNextImage}
                        aria-label="Ảnh tiếp theo"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-revox-red hover:text-white text-revox-dark border border-revox-neutral-border shadow-md flex items-center justify-center transition cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                {/* Multi-Image Thumbnail Strip */}
                {galleryImages.length > 1 && (
                  <div className="flex items-center gap-2.5 mt-3 overflow-x-auto pb-1 no-scrollbar">
                    {galleryImages.map((imgUrl, idx) => {
                      const isCurrent = idx === safeImageIdx;
                      return (
                        <button
                          key={`${idx}-${imgUrl.slice(0, 32)}`}
                          type="button"
                          onClick={() => setSelectedImageIdx(idx)}
                          className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl p-1.5 bg-revox-light border transition-all shrink-0 cursor-pointer overflow-hidden ${
                            isCurrent
                              ? 'border-revox-red ring-2 ring-red-100 shadow-sm'
                              : 'border-revox-neutral-border hover:border-revox-dark/40 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`${product.name} - ảnh ${idx + 1}`}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = fallbackImage;
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Color Swatch Selector — Mobile / Tablet only (paint products only) */}
                {showColorSelector && (
                  <div className="pt-3 sm:pt-4 lg:hidden">
                    <ColorSwatchSelector
                      onSelectColor={(color) => setSelectedColor(color)}
                    />
                  </div>
                )}
              </Reveal>
            </div>

            {/* Right Column: Information & Actions (6 cols) */}
            <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-6">
              
              {/* Desktop Only Title, Code & Description (Desktop 2-col layout unchanged) */}
              <div className="hidden lg:flex lg:flex-col lg:gap-6">
                <Reveal variant="fade-left" delay={100}>
                  <span className="text-[10.5px] sm:text-xs font-bold uppercase tracking-wider text-revox-red bg-revox-red-light px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border border-revox-red/20 inline-block mb-2 sm:mb-3">
                    {product.categoryName}
                  </span>

                  <h1 className="font-heading-now-medium text-[20px] sm:text-3xl font-medium text-revox-dark leading-snug">
                    {(product.name || '').normalize('NFC')}
                  </h1>

                  {product.code && !String(product.code).normalize('NFC').toLowerCase().includes('theo mẫu cung cấp') && (
                    <p className="text-[12.5px] sm:text-sm font-mono font-bold text-revox-red mt-1">
                      Mã sản phẩm: {product.code}
                    </p>
                  )}

                  {Number(product.price) > 0 && (
                    <p className="text-2xl sm:text-3xl font-mono font-black text-revox-red mt-3">
                      {formatVnd(Number(product.price))}
                    </p>
                  )}
                </Reveal>

                <Reveal variant="fade-left" delay={200}>
                  <p className="text-[13.5px] sm:text-sm text-revox-neutral-dark leading-[1.6] sm:leading-relaxed">
                    {product.description || product.summary}
                  </p>
                </Reveal>
              </div>

              {/* Key Features Bullets */}
              {features.length > 0 && (
                <Reveal variant="fade-left" delay={300}>
                  <div className="space-y-2 pt-2.5 sm:pt-3 border-t border-revox-neutral-border/60">
                    <h4 className="text-[11.5px] sm:text-xs font-bold uppercase tracking-wider text-revox-dark">
                      Đặc tính nổi bật:
                    </h4>
                    <ul className="space-y-1.5 sm:space-y-2 text-[13px] sm:text-xs text-revox-dark/90">
                      {features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-snug sm:leading-normal">
                          <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )}

              {/* Action Buttons */}
              <Reveal variant="fade-up" delay={350}>
                <div className="pt-2 sm:pt-4 space-y-2.5 sm:space-y-3">
                  {/* Row 1: Quantity Stepper + Add to Cart Primary CTA */}
                  <div className="flex items-stretch gap-2.5 sm:gap-3">
                    <div className="inline-flex items-center rounded-full border border-revox-neutral-border bg-revox-light/70 px-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Giảm số lượng"
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-revox-dark hover:bg-white hover:text-revox-red transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-[34px] text-center text-sm font-bold text-revox-dark font-mono">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(999, q + 1))}
                        aria-label="Tăng số lượng"
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-revox-dark hover:bg-white hover:text-revox-red transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={`flex-1 py-3 sm:py-3.5 px-5 sm:px-6 rounded-full font-bold text-[13px] sm:text-sm text-white transition-all duration-300 flex items-center justify-center gap-2 hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer ${
                        justAdded
                          ? 'bg-green-600 shadow-md'
                          : 'bg-revox-red hover:bg-revox-red-hover shadow-red-glow'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Đã thêm vào giỏ hàng</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4" />
                          <span>Thêm vào giỏ hàng</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Row 2: Detailed Quote & Hotline */}
                  <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenConsultation(product)}
                      className="w-full sm:flex-1 py-2.5 sm:py-3 px-5 rounded-full font-bold text-[12.5px] sm:text-sm text-revox-dark bg-white hover:bg-revox-light transition-all duration-200 border border-revox-neutral-border flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-revox-red" />
                      <span>Yêu cầu báo giá chi tiết</span>
                    </button>

                    <a
                      href={`tel:${companyInfo.hotlineTel}`}
                      className="w-full sm:w-auto py-2.5 sm:py-3 px-5 rounded-full font-bold text-[12.5px] sm:text-sm text-revox-dark bg-revox-light hover:bg-revox-neutral-border/60 transition-all duration-200 border border-revox-neutral-border flex items-center justify-center gap-2 font-mono"
                    >
                      <PhoneCall className="w-4 h-4 text-revox-red" />
                      <span>{companyInfo.hotline}</span>
                    </a>
                  </div>
                </div>
              </Reveal>

            </div>

            {/* Color Swatch Selector — Desktop full-width single horizontal row (paint products only) */}
            {showColorSelector && (
              <div className="hidden lg:block lg:col-span-12">
                <Reveal variant="fade-up" duration={600}>
                  <ColorSwatchSelector
                    onSelectColor={(color) => setSelectedColor(color)}
                  />
                </Reveal>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* Product Technical Information — Clean Single-Page Editorial Grid */}
      <section className="py-8 sm:py-14 bg-white border-t border-revox-neutral-border/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal variant="fade-up" duration={600}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 lg:gap-x-20 gap-y-8 sm:gap-y-12">

              {/* 1. Mô tả chi tiết */}
              <div>
                <h3 className="text-[16px] sm:text-[18px] font-bold text-revox-red mb-2.5 sm:mb-3">
                  Mô tả chi tiết
                </h3>
                {fullDescription ? (
                  <p className="text-[13.5px] sm:text-[14.5px] text-revox-dark/80 leading-[1.75] whitespace-pre-line">
                    {fullDescription}
                  </p>
                ) : (
                  <p className="text-[13.5px] sm:text-sm text-revox-neutral-dark">
                    Chưa có mô tả chi tiết cho sản phẩm này.
                  </p>
                )}
              </div>

              {/* 2. Thông số kỹ thuật */}
              <div>
                <h3 className="text-[16px] sm:text-[18px] font-bold text-revox-red mb-2.5 sm:mb-3">
                  Thông số kỹ thuật
                </h3>
                {specEntries.length > 0 ? (
                  <dl className="divide-y divide-revox-neutral-border/50 text-[13.5px] sm:text-[14.5px]">
                    {specEntries.map((row) => (
                      <div
                        key={row.key}
                        className={
                          row.label
                            ? 'py-2 first:pt-0 grid grid-cols-[138px_1fr] sm:grid-cols-[160px_1fr] items-baseline gap-x-3'
                            : 'py-2 first:pt-0'
                        }
                      >
                        {row.label ? (
                          <>
                            <dt className="font-semibold text-revox-dark">
                              {row.label}:
                            </dt>
                            <dd className="text-revox-dark/80 leading-relaxed min-w-0">
                              {row.value}
                            </dd>
                          </>
                        ) : (
                          <dd className="text-revox-dark/80 leading-relaxed">
                            {row.value}
                          </dd>
                        )}
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-[13.5px] sm:text-sm text-revox-neutral-dark">
                    Chưa cập nhật thông số kỹ thuật cho sản phẩm này.
                  </p>
                )}
              </div>

              {/* 3. Cách sử dụng & 4. Lưu ý (bố cục 2 cột đối xứng giống hàng trên) */}
              <div
                className={`${
                  productNotes.length > 0 ? '' : 'md:col-span-2'
                } pt-4 sm:pt-6 border-t border-revox-neutral-border/50`}
              >
                <h3 className="text-[16px] sm:text-[18px] font-bold text-revox-red mb-2.5 sm:mb-3">
                  Cách sử dụng
                </h3>
                {guide.length > 0 ? (
                  <div className="space-y-2 text-[13.5px] sm:text-[14.5px] text-revox-dark/80 leading-[1.75]">
                    {guide.map((step, idx) => (
                      <p key={idx}>{step}</p>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13.5px] sm:text-sm text-revox-neutral-dark">
                    Chưa có hướng dẫn cách sử dụng cho sản phẩm này.
                  </p>
                )}
              </div>

              {productNotes.length > 0 && (
                <div className="pt-4 sm:pt-6 border-t border-revox-neutral-border/50">
                  <h3 className="text-[16px] sm:text-[18px] font-bold text-revox-red mb-2.5 sm:mb-3">
                    Lưu ý
                  </h3>
                  <ul className="space-y-2">
                    {productNotes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-[13.5px] sm:text-[14.5px] text-revox-dark/80 leading-[1.75]">
                        <span className="w-1.5 h-1.5 rounded-full bg-revox-red shrink-0 mt-2.5" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </div>
          </Reveal>
        </div>
      </section>

      {/* Other Products Continuous Horizontal Marquee */}
      {otherProducts.length > 0 && (
        <section className="py-7 sm:py-16 bg-white border-t border-revox-neutral-border/60 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal variant="fade-up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 mb-4 sm:mb-8">
                <div>
                  <Badge variant="primary" className="mb-1 sm:mb-2 !text-[10px] sm:!text-xs !px-2.5 sm:!px-3 !py-0.5 sm:!py-1">
                    KHÁM PHÁ THÊM
                  </Badge>
                  <h3 className="text-[18px] sm:text-3xl font-bold sm:font-extrabold text-revox-dark tracking-tight leading-snug">
                    Những Sản Phẩm Khác
                  </h3>
                  <p className="text-[12.5px] sm:text-sm text-revox-neutral-dark mt-0.5 sm:mt-1 leading-relaxed">
                    Các dòng sơn và vật tư phục hồi nội thất ô tô khác trong hệ sinh thái REVOX.
                  </p>
                </div>

                <Link
                  to="/san-pham"
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-1.5 sm:py-2.5 rounded-full text-[11.5px] sm:text-xs font-bold text-revox-dark bg-revox-light hover:bg-revox-red hover:text-white border border-revox-neutral-border transition-all duration-300 shrink-0 self-start sm:self-auto group"
                >
                  <span>Xem tất cả sản phẩm</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </Reveal>

            <div className="revox-marquee-viewport relative overflow-hidden py-1.5 sm:py-2 -mx-2 px-2">
              {/* Subtle left & right edge fades */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-5 sm:w-16 bg-gradient-to-r from-white via-white/75 to-transparent z-10" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-5 sm:w-16 bg-gradient-to-l from-white via-white/75 to-transparent z-10" />

              <div
                key={product.id}
                className="revox-marquee-track"
                style={{ '--marquee-duration': `${marqueeDuration}s` }}
              >
                {[0, 1].map((dupIndex) => (
                  <div
                    key={dupIndex}
                    aria-hidden={dupIndex === 1}
                    className="flex items-stretch gap-2.5 pr-2.5 sm:gap-6 sm:pr-6 shrink-0"
                  >
                    {otherProducts.map((item) => (
                      <div key={`${dupIndex}-${item.id}`} className="w-[158px] sm:w-[295px] shrink-0">
                        <ProductCard
                          product={item}
                          onOpenQuote={() => onOpenConsultation(item)}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA Bottom */}
      <section className="relative overflow-hidden py-8 sm:py-12 bg-[#09090B] text-white rounded-t-[28px] sm:rounded-none">
        <div className="absolute inset-0 bg-tech-grid-dark opacity-50 pointer-events-none" />
        <DarkParticleNetwork density="low" maxDistance={135} opacity={0.9} />
        <Reveal variant="fade-up" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 text-center sm:text-left">
          <div>
            <h3 className="text-[18px] sm:text-2xl font-bold leading-snug">Cần Tư Vấn Kỹ Thuật Cho Ca Bệnh Xe Cụ Thể?</h3>
            <p className="text-[13px] sm:text-sm text-revox-neutral mt-1.5 sm:mt-1 leading-relaxed">
              Gửi hình ảnh tình trạng bề mặt qua Hotline / Zalo 079 539 7519 để kỹ sư REVOX hướng dẫn lựa chọn sản phẩm phù hợp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenConsultation(product)}
            className="w-full sm:w-auto px-6 py-3 rounded-full text-[13px] sm:text-xs font-bold text-white bg-revox-red hover:bg-revox-red-hover transition-colors shadow-red-glow shrink-0"
          >
            Nhận tư vấn ngay
          </button>
        </Reveal>
      </section>

    </div>
  );
};
