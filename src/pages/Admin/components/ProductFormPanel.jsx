import React, { useState, useEffect, useRef } from 'react';
import {
  Save,
  Upload,
  Image as ImageIcon,
  Star,
  Palette,
  AlertCircle,
  Loader2,
  PackagePlus,
  PencilLine,
  RotateCcw,
  X,
  Plus,
  Check
} from 'lucide-react';
import { apiService } from '../../../services/apiService';

const extractProductImages = (product) => {
  if (!product) return [];
  if (Array.isArray(product.images) && product.images.length > 0) {
    return [...new Set(product.images.map((u) => String(u || '').trim()).filter(Boolean))];
  }
  const single = String(product.imageUrl || product.image || '').trim();
  return single ? [single] : [];
};

const formatVnd = (amount) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

const formatSpecsToText = (specs = {}) => {
  if (!specs || typeof specs !== 'object') return '';
  if (String(specs.summary || '').trim()) {
    return String(specs.summary).trim();
  }
  const lines = [];
  if (String(specs.capacity || '').trim()) lines.push(`Quy cách: ${String(specs.capacity).trim()}`);
  if (String(specs.base || '').trim()) lines.push(`Ngoại quan: ${String(specs.base).trim()}`);
  if (String(specs.coverage || '').trim()) lines.push(`Mùi: ${String(specs.coverage).trim()}`);
  if (String(specs.cureTime || '').trim()) lines.push(`Bảo hành: ${String(specs.cureTime).trim()}`);
  if (String(specs.storage || '').trim()) lines.push(`Điều kiện bảo quản: ${String(specs.storage).trim()}`);
  return lines.join('\n');
};

const parseSpecsFromText = (text = '', notesText = '') => {
  const summary = String(text || '').trim();
  const notes = String(notesText || '').trim();
  const result = {
    summary,
    notes,
    capacity: '',
    base: '',
    coverage: '',
    cureTime: '',
    storage: ''
  };

  summary
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      const colonIdx = line.indexOf(':');
      if (colonIdx <= 0) return;
      const key = line.slice(0, colonIdx).trim().toLowerCase();
      const val = line.slice(colonIdx + 1).trim();
      if (!val) return;
      if (key.includes('quy cách')) result.capacity = val;
      else if (key.includes('ngoại quan')) result.base = val;
      else if (key === 'mùi' || key.includes('mùi')) result.coverage = val;
      else if (key.includes('bảo hành')) result.cureTime = val;
      else if (key.includes('bảo quản')) result.storage = val;
    });

  return result;
};

const inferHasColorPalette = (product) => {
  if (!product) return false;
  if (typeof product.hasColorPalette === 'boolean') return product.hasColorPalette;
  if (typeof product.specifications?.hasColorPalette === 'boolean') {
    return product.specifications.hasColorPalette;
  }
  if (product.category === 'tools') return false;
  const name = String(product.name || '').normalize('NFC').toLowerCase().trim();
  const code = String(product.code || '').normalize('NFC').toLowerCase().trim();
  const nonColor = [
    'vệ sinh', 'tẩy', 'làm sạch', 'dung môi', 'pha sơn', 'súng', 'cốc',
    'bàn chải', 'nhám', 'băng keo', 'khăn', 'dụng cụ', 'lót', 'tăng bám',
    'primer', 'phủ bóng', 'phủ mờ', 'phủ bảo vệ', 'topcoat', 'đóng rắn',
    'xúc tác', 'keo', 'bả ', 'bả vá', 'dưỡng', 'tạo vân'
  ];
  if (nonColor.some((kw) => name.includes(kw))) return false;
  return /\bsơn\b/.test(name) || name.startsWith('sơn ') || code === 'vpl' || code === 'dl-1' || code === 'dl1';
};

const buildInitialForm = (product) => {
  if (!product) {
    return {
      code: '',
      name: '',
      price: '',
      category: 'leather',
      surfaceType: '',
      images: [],
      description: '',
      featuresText: '',
      application: '',
      specsText: '',
      notesText: '',
      isFeatured: false,
      hasColorPalette: false
    };
  }

  return {
    code: product.code || '',
    name: product.name || '',
    price: Number(product.price) > 0 ? String(Math.round(Number(product.price))) : '',
    category: product.category || 'leather',
    surfaceType: product.surfaceType || '',
    images: extractProductImages(product),
    description: product.description || product.summary || '',
    featuresText: Array.isArray(product.features) ? product.features.join('\n') : '',
    application: product.application || '',
    specsText: formatSpecsToText(product.specifications),
    notesText: product.specifications?.notes || product.notes || '',
    isFeatured: Boolean(product.isFeatured),
    hasColorPalette: inferHasColorPalette(product)
  };
};

const compressImageToDataUrl = (file, maxSize = 760, quality = 0.8) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width >= height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const AutoGrowTextarea = ({ value, minRows = 4, className = '', ...props }) => {
  const ref = useRef(null);

  useEffect(() => {
    const adjustHeight = () => {
      const el = ref.current;
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    };
    adjustHeight();
    window.addEventListener('resize', adjustHeight);
    return () => window.removeEventListener('resize', adjustHeight);
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={minRows}
      value={value}
      className={`overflow-hidden resize-none ${className}`}
      {...props}
    />
  );
};

export const ProductFormPanel = ({ initialProduct, onSave, onCancelEdit, onClosePanel }) => {
  const [form, setForm] = useState(() => buildInitialForm(initialProduct));
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [imageUrlDraft, setImageUrlDraft] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState(() => apiService.getProductCategoryOptions());
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const fileInputRef = useRef(null);

  const isEditing = Boolean(initialProduct);

  useEffect(() => {
    const syncCats = () => setCategoryOptions(apiService.getProductCategoryOptions());
    syncCats();
    window.addEventListener('revox:products-updated', syncCats);
    return () => window.removeEventListener('revox:products-updated', syncCats);
  }, []);

  const handleCreateCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    try {
      const created = apiService.addCustomProductCategory(trimmed);
      setCategoryOptions(apiService.getProductCategoryOptions());
      handleChange('category', created.id);
      setNewCategoryName('');
    } catch (err) {
      setError(err.message || 'Không thể thêm danh mục mới.');
    }
  };

  const handleDeleteCategory = (cat) => {
    if (!cat?.id) return;
    if (categoryOptions.length <= 1) {
      setError('Cần giữ lại ít nhất 1 danh mục sản phẩm.');
      return;
    }
    if (!window.confirm(`Xóa danh mục "${cat.name}" khỏi danh sách?`)) return;
    try {
      apiService.deleteProductCategory(cat.id);
      const nextOptions = apiService.getProductCategoryOptions();
      setCategoryOptions(nextOptions);
      if (form.category === cat.id && nextOptions[0]) {
        handleChange('category', nextOptions[0].id);
      }
    } catch (err) {
      setError(err.message || 'Không thể xóa danh mục này.');
    }
  };

  useEffect(() => {
    setForm(buildInitialForm(initialProduct));
    setActiveImageIdx(0);
    setImageUrlDraft('');
    setError('');
    setSaving(false);
  }, [initialProduct]);

  useEffect(() => {
    if (activeImageIdx >= form.images.length) {
      setActiveImageIdx(Math.max(0, form.images.length - 1));
    }
  }, [form.images.length, activeImageIdx]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleResetForm = () => {
    setForm(buildInitialForm(null));
    setActiveImageIdx(0);
    setImageUrlDraft('');
    setError('');
    if (isEditing && onCancelEdit) {
      onCancelEdit();
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlDraft.trim();
    if (!url) return;
    if (form.images.includes(url)) {
      setImageUrlDraft('');
      return;
    }
    const nextImages = [...form.images, url];
    handleChange('images', nextImages);
    setActiveImageIdx(nextImages.length - 1);
    setImageUrlDraft('');
  };

  const handleRemoveImage = (idx) => {
    const nextImages = form.images.filter((_, i) => i !== idx);
    handleChange('images', nextImages);
    if (activeImageIdx >= nextImages.length) {
      setActiveImageIdx(Math.max(0, nextImages.length - 1));
    }
  };

  const handleSetMainImage = (idx) => {
    if (idx <= 0 || idx >= form.images.length) return;
    const selected = form.images[idx];
    const nextImages = [selected, ...form.images.filter((_, i) => i !== idx)];
    handleChange('images', nextImages);
    setActiveImageIdx(0);
  };

  const handleFilesChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles = files.filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      setError('Vui lòng chọn tệp hình ảnh (JPG, PNG, WEBP).');
      return;
    }

    setUploadingImage(true);
    setError('');
    try {
      const compressed = await Promise.all(
        validFiles.map((file) => compressImageToDataUrl(file))
      );
      const nextImages = [...form.images, ...compressed];
      handleChange('images', nextImages);
      setActiveImageIdx(nextImages.length - 1);
    } catch (err) {
      setError(err.message || 'Không thể xử lý hình ảnh đã chọn.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) {
      setError('Vui lòng nhập mã sản phẩm (ví dụ: VPL, DL-1, 403D...).');
      return;
    }
    if (!form.name.trim()) {
      setError('Vui lòng nhập tên sản phẩm.');
      return;
    }

    // Tự động gộp URL đang gõ dở trong ô nhập ảnh nếu có
    let finalImages = [...form.images];
    const pendingUrl = imageUrlDraft.trim();
    if (pendingUrl && !finalImages.includes(pendingUrl)) {
      finalImages.push(pendingUrl);
    }

    setSaving(true);
    setError('');
    try {
      const features = form.featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const fullDescription = form.description.trim();
      const parsedPrice = Number(String(form.price || '').replace(/[^\d]/g, ''));
      const price = Number.isFinite(parsedPrice) && parsedPrice > 0 ? Math.round(parsedPrice) : 0;

      const selectedCatObj = categoryOptions.find((c) => c.id === form.category);
      const payload = {
        code: form.code.trim(),
        name: form.name.trim(),
        price,
        category: form.category,
        categoryName: selectedCatObj?.name || '',
        surfaceType: form.surfaceType.trim() || 'Nội thất ô tô',
        images: finalImages,
        imageUrl: finalImages[0] || '',
        summary: fullDescription,
        description: fullDescription,
        features,
        application: form.application.trim(),
        notes: form.notesText.trim(),
        hasColorPalette: Boolean(form.hasColorPalette),
        specifications: {
          ...parseSpecsFromText(form.specsText, form.notesText),
          hasColorPalette: Boolean(form.hasColorPalette)
        },
        isFeatured: form.isFeatured
      };

      await onSave(payload);
      setForm(buildInitialForm(null));
      setActiveImageIdx(0);
      setImageUrlDraft('');
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra khi lưu sản phẩm.');
    } finally {
      setSaving(false);
    }
  };

  const activePreviewUrl = form.images[activeImageIdx] || '';

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
              isEditing ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-revox-red'
            }`}
          >
            {isEditing ? <PencilLine className="w-5 h-5" /> : <PackagePlus className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                {isEditing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              {isEditing && (
                <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-mono font-bold text-[10px] border border-blue-200">
                  {initialProduct.code}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              {isEditing
                ? 'Cập nhật thông tin bên dưới và nhấn Lưu thay đổi.'
                : 'Điền thông tin trực tiếp để đăng sản phẩm lên trang Danh mục REVOX.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isEditing && (
            <button
              type="button"
              onClick={handleResetForm}
              disabled={saving}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 transition cursor-pointer"
            >
              Hủy sửa
            </button>
          )}
          {onClosePanel && (
            <button
              type="button"
              onClick={onClosePanel}
              disabled={saving}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition cursor-pointer"
              title="Thu gọn form"
              aria-label="Thu gọn form"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Inline Form Body */}
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Row 1: Multi-Image Manager + Code, Name, Category */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Multi-Image Gallery Manager */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700">
                Hình ảnh sản phẩm ({form.images.length})
              </label>
              {form.images.length > 0 && (
                <span className="text-[10px] font-semibold text-slate-400">
                  Ảnh đầu tiên là ảnh đại diện
                </span>
              )}
            </div>

            {/* Main Preview Box */}
            <div className="aspect-square rounded-2xl border border-dashed border-slate-300 bg-slate-50 overflow-hidden flex flex-col items-center justify-center p-3 relative">
              {activePreviewUrl ? (
                <>
                  <img
                    src={activePreviewUrl}
                    alt={form.name || 'Xem trước sản phẩm'}
                    className="w-full h-full object-contain"
                  />

                  {/* Top-left badge */}
                  <span
                    className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg text-[10px] font-bold shadow-sm ${
                      activeImageIdx === 0
                        ? 'bg-revox-red text-white'
                        : 'bg-slate-900/75 text-white'
                    }`}
                  >
                    {activeImageIdx === 0 ? 'Ảnh chính' : `Ảnh ${activeImageIdx + 1}/${form.images.length}`}
                  </span>

                  {/* Top-right remove current image */}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(activeImageIdx)}
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-white/95 hover:bg-red-50 text-slate-500 hover:text-red-600 border border-slate-200 shadow-sm transition cursor-pointer"
                    title="Xóa ảnh này"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  {/* Bottom-left Set as Main button for non-primary images */}
                  {activeImageIdx > 0 && (
                    <button
                      type="button"
                      onClick={() => handleSetMainImage(activeImageIdx)}
                      className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-white/95 hover:bg-revox-red hover:text-white text-slate-700 border border-slate-200 shadow-sm text-[10px] font-bold inline-flex items-center gap-1 transition cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      <span>Đặt làm ảnh chính</span>
                    </button>
                  )}
                </>
              ) : (
                <div className="text-center space-y-1.5 text-slate-400 px-2">
                  <ImageIcon className="w-8 h-8 mx-auto opacity-60" />
                  <p className="text-[11px] font-semibold text-slate-500">Chưa chọn ảnh</p>
                  <p className="text-[10px]">Có thể chọn nhiều ảnh cùng lúc</p>
                </div>
              )}
              {uploadingImage && (
                <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-revox-red animate-spin" />
                </div>
              )}
            </div>

            {/* Thumbnail Grid Strip */}
            {form.images.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {form.images.map((imgUrl, idx) => {
                  const isActive = idx === activeImageIdx;
                  return (
                    <div
                      key={`${idx}-${imgUrl.slice(0, 32)}`}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative aspect-square rounded-xl border bg-slate-50 p-1 cursor-pointer transition overflow-hidden group ${
                        isActive
                          ? 'border-revox-red ring-2 ring-red-100'
                          : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`Ảnh ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                      {idx === 0 && (
                        <span className="absolute bottom-0.5 left-0.5 px-1 py-0.2 rounded bg-revox-red text-white text-[8px] font-bold leading-tight">
                          Chính
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveImage(idx);
                        }}
                        className="absolute top-0.5 right-0.5 p-0.5 rounded-md bg-white/90 hover:bg-red-500 hover:text-white text-slate-500 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                        title="Xóa ảnh"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}

                {/* Quick Add More Tile */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="aspect-square rounded-xl border border-dashed border-slate-300 hover:border-revox-red hover:bg-red-50/40 text-slate-400 hover:text-revox-red flex flex-col items-center justify-center gap-0.5 transition cursor-pointer"
                  title="Thêm ảnh từ máy"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-[9px] font-bold">Thêm</span>
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilesChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImage}
              className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-revox-red" />
              <span>{form.images.length > 0 ? 'Tải thêm nhiều ảnh từ máy' : 'Tải ảnh từ máy (chọn nhiều ảnh)'}</span>
            </button>
          </div>

          {/* Basic fields */}
          <div className="lg:col-span-8 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tên sản phẩm <span className="text-revox-red">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="VD: Sơn phục hồi da nội thất REVOX DL-1"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-revox-red focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mã sản phẩm <span className="text-revox-red">*</span>
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => handleChange('code', e.target.value)}
                  placeholder="VD: VPL, DL-1, 403D"
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-revox-red focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Danh mục sản phẩm <span className="text-revox-red">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingCategory((prev) => !prev);
                      setNewCategoryName('');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-revox-red hover:underline cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{isAddingCategory ? 'Đóng' : 'Thêm / Xóa loại'}</span>
                  </button>
                </div>
                <select
                  value={form.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-revox-red focus:outline-none"
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {isAddingCategory && (
                  <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2.5">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleCreateCategory();
                          }
                        }}
                        placeholder="Nhập tên danh mục mới..."
                        className="flex-1 min-w-0 px-3 py-2 text-xs rounded-xl border border-revox-red/40 bg-white focus:border-revox-red focus:outline-none"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={handleCreateCategory}
                        disabled={!newCategoryName.trim()}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-revox-red hover:bg-revox-red-hover text-white transition cursor-pointer disabled:opacity-40 shrink-0"
                      >
                        Thêm
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {categoryOptions.map((cat) => (
                        <span
                          key={cat.id}
                          className={`inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-lg text-[11px] font-semibold border ${
                            form.category === cat.id
                              ? 'bg-red-50 text-revox-red border-red-200'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          <span>{cat.name}</span>
                          {categoryOptions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              title={`Xóa danh mục ${cat.name}`}
                              aria-label={`Xóa danh mục ${cat.name}`}
                              className="w-4 h-4 rounded-md hover:bg-red-100 text-slate-400 hover:text-revox-red inline-flex items-center justify-center transition cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between gap-1">
                  <span>Giá bán (VNĐ)</span>
                  {Number(String(form.price || '').replace(/[^\d]/g, '')) > 0 && (
                    <span className="text-[10.5px] font-mono font-extrabold text-revox-red">
                      {formatVnd(Number(String(form.price || '').replace(/[^\d]/g, '')))}
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.price}
                  onChange={(e) => handleChange('price', e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="VD: 350000 (bỏ trống = Liên hệ)"
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-revox-red focus:outline-none"
                />
              </div>
            </div>

            {/* Add Image by URL Row */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                <span>Thêm ảnh bằng đường dẫn (URL hoặc /images/...)</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={imageUrlDraft}
                  onChange={(e) => setImageUrlDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddImageUrl();
                    }
                  }}
                  placeholder="Dán link ảnh hoặc /images/products/... rồi bấm Thêm ảnh"
                  className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-revox-red focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  disabled={!imageUrlDraft.trim()}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-black text-white transition inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm ảnh</span>
                </button>
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.hasColorPalette}
                onChange={(e) => handleChange('hasColorPalette', e.target.checked)}
                className="w-4 h-4 accent-revox-red rounded cursor-pointer"
              />
              <span className="text-xs font-bold text-slate-700 inline-flex items-center gap-1.5">
                <Palette className={`w-3.5 h-3.5 ${form.hasColorPalette ? 'text-revox-red' : 'text-slate-400'}`} />
                Hiển thị bảng màu cho sản phẩm này
              </span>
            </label>
          </div>
        </div>

        {/* Row 2: Description & Application Guide */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-bold text-slate-700">
                Mô tả sản phẩm
              </label>
              <span className="text-[10px] text-slate-400">
                Tự rút gọn &quot;...&quot; trên thẻ
              </span>
            </div>
            <AutoGrowTextarea
              minRows={4}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Nhập mô tả công dụng, thành phần, ưu điểm kỹ thuật và hiệu quả thi công của sản phẩm..."
              className="w-full px-3.5 py-2.5 text-xs leading-relaxed rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-revox-red focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Cách sử dụng
            </label>
            <AutoGrowTextarea
              minRows={4}
              value={form.application}
              onChange={(e) => handleChange('application', e.target.value)}
              placeholder={'Bước 1: Vệ sinh sạch bề mặt cần thi công\nBước 2: Phủ lớp lót tăng bám phù hợp\nBước 3: Phun đều sơn màu và sấy khô hoàn thiện'}
              className="w-full px-3.5 py-2.5 text-xs leading-relaxed rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-revox-red focus:outline-none"
            />
          </div>
        </div>

        {/* Row 3: Technical Specifications (combined) & Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Thông số kỹ thuật (mỗi dòng 1 thông số)
            </label>
            <AutoGrowTextarea
              minRows={5}
              value={form.specsText}
              onChange={(e) => handleChange('specsText', e.target.value)}
              placeholder={'Quy cách: 1 kg / 4 kg\nNgoại quan: 9 màu cơ bản\nMùi: Mùi dung môi nhẹ\nBảo hành: 1 năm\nĐiều kiện bảo quản: Nơi khô ráo, thoáng mát, đậy kín nắp sau khi dùng'}
              className="w-full px-3.5 py-2.5 text-xs leading-relaxed rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-revox-red focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Lưu ý
            </label>
            <AutoGrowTextarea
              minRows={5}
              value={form.notesText}
              onChange={(e) => handleChange('notesText', e.target.value)}
              placeholder={'Lắc đều trước khi sử dụng\nThi công ở nơi thông thoáng, tránh lửa và nguồn nhiệt cao\nĐeo khẩu trang và găng tay bảo hộ khi phun sơn'}
              className="w-full px-3.5 py-2.5 text-xs leading-relaxed rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-revox-red focus:outline-none"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleResetForm}
            disabled={saving}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEditing ? 'Hủy chỉnh sửa' : 'Làm trống form'}</span>
          </button>
          <button
            type="submit"
            disabled={saving || uploadingImage}
            className="px-6 py-2.5 rounded-xl text-xs font-bold bg-revox-red hover:bg-revox-red-hover text-white shadow-red-glow transition flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang lưu...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{isEditing ? 'Lưu thay đổi' : 'Thêm sản phẩm'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
