import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import { useProducts } from '../../../hooks/useProducts';
import { ProductCard } from '../../../components/common/ProductCard';
import { Badge } from '../../../components/common/Badge';
import { Reveal, StaggerContainer } from '../../../components/common/Reveal';

const CORE_CATEGORY_ORDER = ['plastic', 'leather', 'felt'];

const pickBestRepresentative = (items) => {
  if (!items.length) return null;
  const score = (p) => {
    const name = String(p?.name || '').normalize('NFC').toLowerCase();
    const code = String(p?.code || '').toLowerCase();
    let s = 0;
    if (name.startsWith('sơn ') || /\bsơn\b/.test(name)) s += 4;
    if (['vpl', 'dl-1', 'dl1', 'dn-1', 'tpl', 'fvn'].includes(code)) s += 3;
    if (p?.isFeatured) s += 2;
    return s;
  };
  return [...items].sort((a, b) => score(b) - score(a))[0];
};

const buildDiverseFeaturedProducts = (productsData, productCategories) => {
  const colorMeterCat = productCategories.find(
    (c) =>
      c.id !== 'all' &&
      (c.id.includes('do-mau') ||
        String(c.name || '').normalize('NFC').toLowerCase().includes('đo màu'))
  );

  const orderedCatIds = [
    ...CORE_CATEGORY_ORDER,
    ...(colorMeterCat ? [colorMeterCat.id] : []),
    ...productCategories
      .map((c) => c.id)
      .filter(
        (id) =>
          id !== 'all' &&
          !CORE_CATEGORY_ORDER.includes(id) &&
          id !== colorMeterCat?.id &&
          id !== 'tools'
      ),
    'tools'
  ];

  const picked = [];
  const pickedIds = new Set();

  for (const catId of orderedCatIds) {
    if (picked.length >= 4) break;
    const group = productsData.filter((p) => p.category === catId && !pickedIds.has(p.id));
    const rep = pickBestRepresentative(group);
    if (rep) {
      picked.push(rep);
      pickedIds.add(rep.id);
    }
  }

  // Fallback fill if fewer than 4 categories have products
  if (picked.length < 4) {
    for (const p of productsData) {
      if (picked.length >= 4) break;
      if (!pickedIds.has(p.id)) {
        picked.push(p);
        pickedIds.add(p.id);
      }
    }
  }

  return picked;
};

export const FeaturedProducts = ({ onOpenQuote }) => {
  const [selectedCat, setSelectedCat] = useState('all');
  const { products: productsData, categories: productCategories } = useProducts();

  const filteredProducts = (selectedCat === 'all'
    ? buildDiverseFeaturedProducts(productsData, productCategories)
    : productsData.filter(p => p.category === selectedCat).slice(0, 4)
  );

  return (
    <section id="san-pham" className="py-10 sm:py-20 bg-[#F4F5F7] relative border-b border-revox-neutral-border/60">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">

        {/* Section Header: Title left, Button right */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-6 mb-4 sm:mb-10">
          <Reveal variant="fade-right" className="max-w-2xl">
            <div className="flex items-center justify-between gap-2 mb-2 sm:mb-2.5">
              <Badge variant="primary">
                SẢN PHẨM REVOX
              </Badge>
              <Link
                to="/san-pham"
                className="sm:hidden inline-flex items-center gap-1 text-[12px] font-bold text-revox-red"
              >
                <span>Xem tất cả</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <h2 className="text-[21px] sm:text-4xl font-extrabold text-revox-dark tracking-tight leading-snug sm:leading-tight">
              Sơn & Vật tư nội thất ô tô
            </h2>
            <p className="mt-1.5 sm:mt-3 text-[12.5px] sm:text-base text-revox-neutral-dark leading-relaxed">
              Hệ sơn gốc nước chuyên dụng phục hồi và đổi màu da, nhựa táp-lô cho xưởng dịch vụ và garage.
            </p>
          </Reveal>

          <Reveal variant="fade-left" className="hidden sm:block">
            <Link
              to="/san-pham"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold text-revox-dark bg-white hover:bg-revox-red hover:text-white transition-all duration-300 border border-revox-neutral-border shadow-sm shrink-0 self-start md:self-auto group hover:-translate-y-0.5"
            >
              <span>Xem tất cả sản phẩm</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
            </Link>
          </Reveal>
        </div>

        {/* Category Pills Filter */}
        <Reveal variant="fade-up" delay={100}>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-4 mb-4 sm:mb-8 no-scrollbar">
            {productCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[12px] sm:text-xs font-bold whitespace-nowrap transition-all duration-200 border ${selectedCat === cat.id
                  ? 'bg-revox-dark text-white border-revox-dark shadow-sm'
                  : 'bg-white text-revox-dark border-revox-neutral-border hover:border-revox-dark/40'
                  }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </Reveal>

        {/* 4-Column Grid on Desktop with Staggered Reveal */}
        {filteredProducts.length > 0 ? (
          <StaggerContainer
            key={selectedCat} // Re-animate smoothly on filter switch
            staggerDelay={120}
            className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6"
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenQuote={onOpenQuote}
              />
            ))}
          </StaggerContainer>
        ) : (
          <div className="py-14 px-6 text-center bg-white rounded-3xl border border-revox-neutral-border/80 shadow-sm space-y-2">
            <Layers className="w-8 h-8 text-revox-red mx-auto opacity-80" />
            <p className="text-sm font-bold text-revox-dark">
              Chưa có sản phẩm nào trong danh mục này
            </p>
            <p className="text-xs text-revox-neutral-dark">
              Quản trị viên có thể thêm sản phẩm mới trực tiếp tại trang <Link to="/admin" className="text-revox-red font-bold hover:underline">/admin</Link>.
            </p>
          </div>
        )}

      </div>
    </section>
  );
};
