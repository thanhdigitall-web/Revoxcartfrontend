import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProductSlug } from '../../services/apiService';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  PackageOpen,
  CheckCircle2
} from 'lucide-react';
import { useCart } from '../../context/CartContext';

const formatVnd = (amount) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

export const CartDrawer = () => {
  const {
    items,
    totalItems,
    totalPrice,
    hasPricedItems,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart
  } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isCartOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  const handleGoToCheckout = () => {
    closeCart();
    navigate('/gio-hang');
  };

  return (
    <div
      aria-hidden={!isCartOpen}
      className={`fixed inset-0 z-50 overflow-hidden transition-[visibility] duration-300 ${
        isCartOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ease-out ${
          isCartOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={closeCart}
      />

      {/* Slide-over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Giỏ hàng sản phẩm REVOX"
        className={`fixed inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl flex flex-col z-10 will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-revox-neutral-border flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-revox-red-light text-revox-red flex items-center justify-center">
              <ShoppingCart className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-revox-dark leading-tight flex items-center gap-2">
                <span>Giỏ hàng của bạn</span>
                <span className="inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full bg-revox-red text-white text-[11px] font-black">
                  {totalItems}
                </span>
              </h2>
              <p className="text-[11px] text-revox-neutral-dark">
                Chọn vật tư & gửi đơn đặt hàng / báo giá nhanh
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Đóng giỏ hàng"
            className="p-2 rounded-full hover:bg-revox-light text-revox-neutral-dark hover:text-revox-dark transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-16 h-16 rounded-2xl bg-revox-light border border-revox-neutral-border flex items-center justify-center text-revox-neutral-dark mb-4">
                <PackageOpen className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-revox-dark mb-1.5">
                Giỏ hàng đang trống
              </h3>
              <p className="text-xs text-revox-neutral-dark max-w-[260px] leading-relaxed mb-6">
                Hãy chọn các mã sơn da, sơn nhựa, sơn nỉ hoặc dụng cụ thi công REVOX để thêm vào giỏ hàng.
              </p>
              <Link
                to="/san-pham"
                onClick={closeCart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-revox-red hover:bg-revox-red-hover text-white text-xs font-bold shadow-red-glow transition-all"
              >
                <span>Khám phá sản phẩm</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Top Utility Row */}
              <div className="flex items-center justify-between text-xs pb-1">
                <span className="text-revox-neutral-dark font-medium">
                  {items.length} dòng sản phẩm ({totalItems} sản phẩm)
                </span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-revox-neutral-dark hover:text-revox-red font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa tất cả</span>
                </button>
              </div>

              {items.map((item) => (
                <div
                  key={item.key}
                  className="p-3 rounded-2xl border border-revox-neutral-border/90 bg-white hover:border-revox-red/40 transition-colors flex gap-3 shadow-sm"
                >
                  {/* Thumbnail */}
                  <Link
                    to={`/san-pham/${getProductSlug({ name: item.name, id: item.productId })}`}
                    onClick={closeCart}
                    className="w-20 h-20 rounded-xl bg-revox-light border border-revox-neutral-border/60 p-1.5 flex items-center justify-center shrink-0 overflow-hidden"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/images/products/home/revox-vpl-4kg-800.webp';
                      }}
                    />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        {item.code && !String(item.code).normalize('NFC').toLowerCase().includes('theo mẫu cung cấp') && (
                          <span className="inline-block text-[10px] font-mono font-black uppercase tracking-wider text-revox-red bg-revox-red-light px-1.5 py-0.5 rounded mb-1">
                            {item.code}
                          </span>
                        )}
                        <Link
                          to={`/san-pham/${getProductSlug({ name: item.name, id: item.productId })}`}
                          onClick={closeCart}
                          className="block text-xs sm:text-[13px] font-bold text-revox-dark hover:text-revox-red transition-colors line-clamp-2 leading-snug"
                        >
                          {item.name}
                        </Link>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Xóa ${item.name}`}
                        className="p-1 rounded-lg text-slate-400 hover:text-revox-red hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Meta: Selected Color & Capacity */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      {item.selectedColor?.name && (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-revox-dark bg-revox-light px-2 py-0.5 rounded-full border border-revox-neutral-border/80">
                          {item.selectedColor.hex && (
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: item.selectedColor.hex }}
                            />
                          )}
                          <span>Màu: {item.selectedColor.name}</span>
                        </span>
                      )}
                      {item.capacity && (
                        <span className="text-[10.5px] text-revox-neutral-dark">
                          {item.capacity}
                        </span>
                      )}
                    </div>

                    {/* Bottom Row: Quantity Stepper + Price/Quote label */}
                    <div className="mt-auto pt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-lg border border-revox-neutral-border bg-revox-light/50 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label="Giảm số lượng"
                          className="w-7 h-7 flex items-center justify-center text-revox-dark hover:bg-white hover:text-revox-red transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="min-w-[30px] text-center text-xs font-bold text-revox-dark font-mono">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label="Tăng số lượng"
                          className="w-7 h-7 flex items-center justify-center text-revox-dark hover:bg-white hover:text-revox-red transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-bold text-revox-dark">
                        {item.price > 0 ? formatVnd(item.price * item.quantity) : 'Báo giá đại lý'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-revox-neutral-border bg-revox-light/40 space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-revox-neutral-dark">
                <span>Tổng số lượng:</span>
                <span className="font-bold text-revox-dark">{totalItems} sản phẩm</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-revox-dark">Tạm tính:</span>
                <span className="font-extrabold text-revox-red">
                  {hasPricedItems && totalPrice > 0 ? formatVnd(totalPrice) : 'Liên hệ báo giá tốt nhất'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-green-700 bg-green-50 border border-green-200/80 rounded-xl px-3 py-2">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Hỗ trợ chiết khấu sỉ cho Garage & giao hàng toàn quốc</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={handleGoToCheckout}
                className="w-full py-3 px-4 rounded-full bg-revox-red hover:bg-revox-red-hover text-white text-xs sm:text-sm font-bold shadow-red-glow flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
              >
                <span>Đặt hàng / Gửi yêu cầu báo giá</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={closeCart}
                className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-revox-light text-revox-dark text-xs font-bold border border-revox-neutral-border transition-colors cursor-pointer"
              >
                Tiếp tục chọn sản phẩm
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
