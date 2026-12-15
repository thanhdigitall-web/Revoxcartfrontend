import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getProductSlug } from '../../services/apiService';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  PackageOpen,
  PhoneCall,
  ShieldCheck,
  Truck,
  Send,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Badge } from '../../components/common/Badge';
import { apiService } from '../../services/apiService';
import { companyInfo } from '../../data/companyInfo';

const formatVnd = (amount) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

export const CartPage = () => {
  const {
    items,
    totalItems,
    totalPrice,
    hasPricedItems,
    updateQuantity,
    removeItem,
    clearCart
  } = useCart();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    city: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState(null);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    const fullName = form.fullName.trim();
    const phone = form.phone.trim();

    if (!fullName || !phone) {
      setErrorMsg('Vui lòng nhập đầy đủ Họ tên và Số điện thoại để REVOX xác nhận đơn hàng.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const orderLines = items.map((item, index) => {
        const parts = [
          `${index + 1}. [${item.code || item.productId}] ${item.name}`,
          item.selectedColor?.name ? `(Màu: ${item.selectedColor.name})` : '',
          item.capacity ? `(${item.capacity})` : '',
          `× ${item.quantity}`
        ].filter(Boolean);
        return parts.join(' ');
      });

      const structuredNotes = [
        '=== CHI TIẾT ĐƠN HÀNG GIỎ HÀNG ===',
        ...orderLines,
        `Tổng số lượng: ${totalItems} sản phẩm`,
        hasPricedItems && totalPrice > 0 ? `Tạm tính: ${formatVnd(totalPrice)}` : 'Hình thức: Báo giá đại lý / Garage',
        form.notes.trim() ? `Ghi chú khách hàng: ${form.notes.trim()}` : ''
      ]
        .filter(Boolean)
        .join('\n');

      const payload = {
        fullName,
        phone,
        email: '',
        workshopName: 'Khách đặt hàng qua Giỏ hàng Website',
        city: form.city.trim() || 'Toàn quốc',
        productCategory: `Đơn hàng giỏ hàng (${items.length} mã / ${totalItems} SP)`,
        estimatedQuantity: `${totalItems} sản phẩm`,
        notes: structuredNotes
      };

      const res = await apiService.submitQuoteRequest(payload);
      const orderCode =
        res?.data?.id ||
        res?.data?._id?.slice(-6)?.toUpperCase() ||
        `RVX-${Date.now().toString().slice(-6)}`;

      const snapshot = {
        orderCode,
        customer: { ...form, fullName, phone },
        items: [...items],
        totalItems,
        totalPrice,
        hasPricedItems,
        createdAt: new Date().toLocaleString('vi-VN'),
        message:
          res?.message ||
          'Đơn hàng của bạn đã được ghi nhận! Chuyên viên REVOX sẽ liên hệ xác nhận & báo giá chi tiết qua Zalo/Điện thoại trong 15 phút.'
      };

      setSubmittedOrder(snapshot);
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(err?.message || 'Có lỗi xảy ra khi gửi đơn hàng. Vui lòng thử lại hoặc gọi Hotline.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in pb-16 sm:pb-24 bg-white">
      {/* Top Breadcrumb Bar */}
      <section className="bg-gradient-to-b from-revox-light/70 to-white py-2.5 sm:py-4 border-b border-revox-neutral-border/60">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Giỏ hàng' }]} className="mb-0" />
        </div>
      </section>

      <section className="pt-4 sm:pt-10">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3 mb-4 sm:mb-8">
            <div>
              <Badge variant="primary" className="mb-1.5 sm:mb-2 !text-[10px] sm:!text-xs !px-2.5 sm:!px-3 !py-0.5 sm:!py-1">
                REVOX ORDER CART
              </Badge>
              <h1 className="text-[20px] sm:text-4xl font-extrabold text-revox-dark tracking-tight flex flex-wrap items-center gap-2 sm:gap-3 leading-tight">
                <span>Giỏ hàng của bạn</span>
                {!submittedOrder && totalItems > 0 && (
                  <span className="inline-flex items-center justify-center px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-revox-red-light text-revox-red text-[11px] sm:text-sm font-black whitespace-nowrap shrink-0">
                    {totalItems} sản phẩm
                  </span>
                )}
              </h1>
            </div>

            <Link
              to="/san-pham"
              className="inline-flex items-center gap-1.5 text-[12px] sm:text-sm font-bold text-revox-dark hover:text-revox-red transition-colors self-start sm:self-auto"
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Tiếp tục xem sản phẩm</span>
            </Link>
          </div>

          {/* 1. Order Submitted Success View */}
          {submittedOrder ? (
            <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-green-200 shadow-card p-6 sm:p-10 text-center">
              <div className="w-16 h-16 rounded-2xl bg-green-50 border border-green-200 text-green-600 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-extrabold uppercase tracking-wider mb-2">
                Gửi đơn hàng thành công
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-revox-dark">
                Cảm ơn {submittedOrder.customer.fullName}!
              </h2>
              <p className="text-xs sm:text-sm text-revox-neutral-dark mt-2 max-w-xl mx-auto leading-relaxed">
                {submittedOrder.message}
              </p>

              <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-revox-light/70 border border-revox-neutral-border text-left space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-revox-neutral-border/70 text-xs">
                  <div>
                    <span className="text-revox-neutral-dark">Mã đơn: </span>
                    <span className="font-mono font-black text-revox-red">{submittedOrder.orderCode}</span>
                  </div>
                  <span className="text-revox-neutral-dark">{submittedOrder.createdAt}</span>
                </div>

                <div className="space-y-2">
                  {submittedOrder.items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-revox-red mr-1.5">
                          [{item.code || 'REVOX'}]
                        </span>
                        <span className="font-semibold text-revox-dark">{item.name}</span>
                        {item.selectedColor?.name && (
                          <span className="text-revox-neutral-dark ml-1.5">
                            (Màu: {item.selectedColor.name})
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-bold text-revox-dark shrink-0">
                        × {item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-revox-neutral-border/70 flex items-center justify-between text-xs sm:text-sm font-bold text-revox-dark">
                  <span>Tổng số lượng:</span>
                  <span className="text-revox-red">{submittedOrder.totalItems} sản phẩm</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  to="/san-pham"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-revox-red hover:bg-revox-red-hover text-white text-xs sm:text-sm font-bold shadow-red-glow transition-all"
                >
                  <span>Quay lại danh mục sản phẩm</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href={`tel:${companyInfo.hotlineTel}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-revox-light hover:bg-revox-neutral-border/60 text-revox-dark text-xs sm:text-sm font-bold border border-revox-neutral-border transition-colors font-mono"
                >
                  <PhoneCall className="w-4 h-4 text-revox-red" />
                  <span>Hotline: {companyInfo.hotline}</span>
                </a>
              </div>
            </div>
          ) : items.length === 0 ? (
            /* 2. Empty Cart View */
            <div className="max-w-xl mx-auto py-14 px-6 text-center bg-revox-light/40 rounded-3xl border border-revox-neutral-border">
              <div className="w-16 h-16 rounded-2xl bg-white border border-revox-neutral-border shadow-sm flex items-center justify-center text-revox-neutral-dark mx-auto mb-4">
                <PackageOpen className="w-8 h-8" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-revox-dark mb-2">
                Giỏ hàng của bạn đang trống
              </h2>
              <p className="text-xs sm:text-sm text-revox-neutral-dark max-w-md mx-auto leading-relaxed mb-6">
                Khám phá hệ sinh thái sơn da, sơn nhựa nội thất, phục hồi nỉ và dụng cụ thi công chuẩn OEM của REVOX.
              </p>
              <Link
                to="/san-pham"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-revox-red hover:bg-revox-red-hover text-white text-xs sm:text-sm font-bold shadow-red-glow transition-all"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Xem danh mục sản phẩm</span>
              </Link>
            </div>
          ) : (
            /* 3. Cart Items + Checkout Form (2 Columns) */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start">
              {/* Left Column: Cart Items */}
              <div className="lg:col-span-7 space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between gap-2 bg-revox-light/70 border border-revox-neutral-border rounded-xl sm:rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-[12px] sm:text-sm">
                  <span className="font-bold text-revox-dark truncate">
                    Đã chọn ({items.length} dòng sản phẩm)
                  </span>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="inline-flex items-center gap-1 sm:gap-1.5 text-[11.5px] sm:text-xs font-bold text-revox-neutral-dark hover:text-revox-red transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Xóa toàn bộ</span>
                  </button>
                </div>

                <div className="space-y-2.5 sm:space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-revox-neutral-border hover:border-revox-red/40 shadow-sm transition-all flex flex-col sm:flex-row gap-3 sm:gap-4"
                    >
                      <div className="flex gap-3 sm:gap-3.5 flex-1 min-w-0">
                        <Link
                          to={`/san-pham/${getProductSlug({ name: item.name, id: item.productId })}`}
                          className="w-[70px] h-[70px] sm:w-24 sm:h-24 rounded-xl bg-revox-light border border-revox-neutral-border/70 p-1.5 sm:p-2 flex items-center justify-center shrink-0 overflow-hidden"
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

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-0.5 sm:mb-1">
                            {item.code && (
                              <span className="text-[9.5px] sm:text-[10.5px] font-mono font-black uppercase tracking-wider text-revox-red bg-revox-red-light px-1.5 sm:px-2 py-0.5 rounded-md">
                                {item.code}
                              </span>
                            )}
                            <span className="text-[10.5px] sm:text-[11px] text-revox-neutral-dark font-medium">
                              {item.categoryName}
                            </span>
                          </div>

                          <Link
                            to={`/san-pham/${getProductSlug({ name: item.name, id: item.productId })}`}
                            className="block text-[13.5px] sm:text-base font-bold text-revox-dark hover:text-revox-red transition-colors leading-snug"
                          >
                            {item.name}
                          </Link>

                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1 sm:mt-1.5">
                            {item.selectedColor?.name && (
                              <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[10.5px] sm:text-[11px] font-semibold text-revox-dark bg-revox-light px-2 sm:px-2.5 py-0.5 rounded-full border border-revox-neutral-border">
                                {item.selectedColor.hex && (
                                  <span
                                    className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-black/15"
                                    style={{ backgroundColor: item.selectedColor.hex }}
                                  />
                                )}
                                <span>Màu: {item.selectedColor.name}</span>
                              </span>
                            )}
                            {item.capacity && (
                              <span className="text-[11.5px] sm:text-xs text-revox-neutral-dark leading-snug">
                                Quy cách: <strong className="text-revox-dark">{item.capacity}</strong>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Quantity + Price + Delete */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-revox-neutral-border/60 shrink-0">
                        <div className="inline-flex items-center rounded-lg sm:rounded-xl border border-revox-neutral-border bg-revox-light/50 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            aria-label="Giảm số lượng"
                            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-revox-dark hover:bg-white hover:text-revox-red transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </button>
                          <span className="min-w-[30px] sm:min-w-[36px] text-center text-[12.5px] sm:text-sm font-bold text-revox-dark font-mono">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            aria-label="Tăng số lượng"
                            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-revox-dark hover:bg-white hover:text-revox-red transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2.5 sm:gap-3">
                          <div className="text-right">
                            {item.price > 0 ? (
                              <>
                                <span className="block font-mono text-[13px] sm:text-sm font-extrabold text-revox-red">
                                  {formatVnd(item.price * item.quantity)}
                                </span>
                                {item.quantity > 1 && (
                                  <span className="block font-mono text-[10.5px] text-revox-neutral-dark">
                                    {formatVnd(item.price)} / SP
                                  </span>
                                )}
                              </>
                            ) : (
                              <span className="text-[12px] sm:text-sm font-bold text-revox-dark">
                                Báo giá đại lý
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Xóa ${item.name}`}
                            className="p-1 sm:p-1.5 rounded-lg text-slate-400 hover:text-revox-red hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Trust Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-1 sm:pt-2">
                  <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-revox-light/60 border border-revox-neutral-border flex items-center gap-2.5 sm:gap-3">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white border border-revox-neutral-border flex items-center justify-center text-revox-red shrink-0">
                      <Truck className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                    </div>
                    <div>
                      <p className="text-[12px] sm:text-xs font-bold text-revox-dark leading-snug">Giao hàng toàn quốc</p>
                      <p className="text-[11px] text-revox-neutral-dark leading-snug">Đóng gói chuẩn vật tư hóa chất an toàn</p>
                    </div>
                  </div>
                  <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-revox-light/60 border border-revox-neutral-border flex items-center gap-2.5 sm:gap-3">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white border border-revox-neutral-border flex items-center justify-center text-green-600 shrink-0">
                      <ShieldCheck className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                    </div>
                    <div>
                      <p className="text-[12px] sm:text-xs font-bold text-revox-dark leading-snug">Chiết khấu tốt cho Garage</p>
                      <p className="text-[11px] text-revox-neutral-dark leading-snug">Kèm hướng dẫn quy trình & kỹ thuật thi công</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Order / Quote Checkout Form */}
              <div className="lg:col-span-5 lg:sticky lg:top-28">
                <form
                  onSubmit={handleSubmitOrder}
                  className="bg-white rounded-2xl sm:rounded-3xl border border-revox-neutral-border shadow-card p-4 sm:p-6 space-y-3.5 sm:space-y-4"
                >
                  <div className="pb-2.5 sm:pb-3 border-b border-revox-neutral-border/70">
                    <h2 className="text-[15.5px] sm:text-lg font-extrabold text-revox-dark">
                      Thông tin đặt hàng & báo giá
                    </h2>
                    <p className="text-[11.5px] sm:text-xs text-revox-neutral-dark mt-1 leading-relaxed">
                      Điền thông tin nhận hàng để REVOX xác nhận đơn và gửi báo giá chiết khấu tốt nhất.
                    </p>
                  </div>

                  {/* Summary box */}
                  <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-revox-light/70 border border-revox-neutral-border/80 space-y-1.5 text-[11.5px] sm:text-xs">
                    <div className="flex items-center justify-between text-revox-neutral-dark">
                      <span>Số dòng sản phẩm:</span>
                      <span className="font-bold text-revox-dark">{items.length} mã</span>
                    </div>
                    <div className="flex items-center justify-between text-revox-neutral-dark">
                      <span>Tổng số lượng:</span>
                      <span className="font-bold text-revox-dark">{totalItems} sản phẩm</span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-revox-neutral-border/70 text-[13px] sm:text-sm">
                      <span className="font-bold text-revox-dark">Tạm tính:</span>
                      <span className="font-extrabold text-revox-red">
                        {hasPricedItems && totalPrice > 0 ? formatVnd(totalPrice) : 'Liên hệ báo giá'}
                      </span>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="p-2.5 sm:p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11.5px] sm:text-xs font-medium flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="space-y-2.5 sm:space-y-3">
                    <div>
                      <label className="block text-[11.5px] sm:text-xs font-bold text-revox-dark mb-1">
                        Họ và tên <span className="text-revox-red">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => handleChange('fullName', e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="w-full px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-revox-light/50 border border-revox-neutral-border text-[13px] sm:text-sm focus:outline-none focus:bg-white focus:border-revox-red transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] sm:text-xs font-bold text-revox-dark mb-1">
                        Số điện thoại / Zalo <span className="text-revox-red">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        placeholder="09xx xxx xxx"
                        className="w-full px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-revox-light/50 border border-revox-neutral-border text-[13px] sm:text-sm focus:outline-none focus:bg-white focus:border-revox-red transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] sm:text-xs font-bold text-revox-dark mb-1">
                        Tỉnh / Thành phố
                      </label>
                      <input
                        type="text"
                        value={form.city}
                        onChange={(e) => handleChange('city', e.target.value)}
                        placeholder="VD: Đà Nẵng, TP.HCM, Hà Nội"
                        className="w-full px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-revox-light/50 border border-revox-neutral-border text-[13px] sm:text-sm focus:outline-none focus:bg-white focus:border-revox-red transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] sm:text-xs font-bold text-revox-dark mb-1">
                        Ghi chú đơn hàng
                      </label>
                      <textarea
                        rows={3}
                        value={form.notes}
                        onChange={(e) => handleChange('notes', e.target.value)}
                        placeholder="Yêu cầu pha màu theo mã xe, địa chỉ giao hàng chi tiết..."
                        className="w-full px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-revox-light/50 border border-revox-neutral-border text-[13px] sm:text-sm focus:outline-none focus:bg-white focus:border-revox-red transition-colors resize-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 sm:py-3.5 px-5 rounded-full bg-revox-red hover:bg-revox-red-hover disabled:opacity-60 text-white text-[13px] sm:text-sm font-bold shadow-red-glow flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang gửi đơn hàng...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Xác nhận gửi đơn hàng ({totalItems} SP)</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-center text-revox-neutral-dark">
                    Cần hỗ trợ gấp? Gọi ngay{' '}
                    <a
                      href={`tel:${companyInfo.hotlineTel}`}
                      className="font-bold text-revox-red hover:underline font-mono"
                    >
                      {companyInfo.hotline}
                    </a>
                  </p>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default CartPage;
