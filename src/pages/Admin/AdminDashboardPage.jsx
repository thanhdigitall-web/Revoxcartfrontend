import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Users,
  PhoneCall,
  FileText,
  CheckCircle2,
  Search,
  Car,
  Lock,
  LogOut,
  Package,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Star,
  AlertTriangle,
  MessageSquare,
  Play,
  X,
  BookOpen,
  Menu,
  ShoppingCart
} from 'lucide-react';
import { apiService, ARTICLE_CATEGORY_OPTIONS, getProductSlug } from '../../services/apiService';
import { useProducts } from '../../hooks/useProducts';
import { useReviews } from '../../hooks/useReviews';
import { useArticles } from '../../hooks/useArticles';
import { AuthModal } from '../../components/auth/AuthModal';
import { RevoxLogo } from '../../components/common/RevoxLogo';
import { ProductFormPanel } from './components/ProductFormPanel';
import { ArticleFormPanel } from './components/ArticleFormPanel';

const DEFAULT_PRODUCT_IMAGE = '/images/products/home/revox-vpl-4kg-800.webp';

const parseOrderSummary = (quote) => {
  const rawNotes = String(quote?.notes || '').trim();
  const lines = rawNotes
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const items = [];
  let priceText = '';

  for (const line of lines) {
    if (line.startsWith('===') || line.startsWith('Tổng số lượng:')) continue;
    if (line.startsWith('Tạm tính:')) {
      priceText = line.replace(/^Tạm tính:\s*/i, '').trim();
      continue;
    }
    if (line.startsWith('Hình thức:')) {
      if (!priceText) priceText = 'Liên hệ báo giá';
      continue;
    }
    if (line.startsWith('Ghi chú khách hàng:')) continue;

    // Parse product line e.g. "1. [CODE] Tên sản phẩm (Quy cách) × 2"
    if (/^\d+\.\s*/.test(line)) {
      let cleaned = line.replace(/^\d+\.\s*/, '');
      cleaned = cleaned.replace(/^\[[^\]]*\]\s*/, '');
      const qtyMatch = cleaned.match(/[×x]\s*(\d+)\s*$/i);
      const qty = qtyMatch ? Number(qtyMatch[1]) : 1;
      if (qtyMatch) {
        cleaned = cleaned.slice(0, qtyMatch.index).trim();
      }
      // Strip trailing capacity/color parentheses except keep clean product name
      cleaned = cleaned.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
      if (cleaned) {
        items.push({ name: cleaned, qty });
      }
    }
  }

  return {
    items,
    priceText: priceText || (quote?.quotedAmount ? String(quote.quotedAmount) : 'Liên hệ báo giá')
  };
};

const ALLOWED_TABS = ['products', 'articles', 'consultations', 'quotes'];

export const AdminDashboardPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTabParam = searchParams.get('tab');
  const [currentUser, setCurrentUser] = useState(() => apiService.getCurrentUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(
    ALLOWED_TABS.includes(initialTabParam) ? initialTabParam : 'products'
  ); // 'products' | 'articles' | 'consultations' | 'quotes' | 'reviews'
  const [consultations, setConsultations] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [articleCategoryFilter, setArticleCategoryFilter] = useState('all');
  const [reviewRatingFilter, setReviewRatingFilter] = useState('all');

  // Product, Blog & Review management states (live-synced with Storefront)
  const { products, categories, refreshProducts } = useProducts();
  const { articles, refreshArticles } = useArticles();
  const { reviews, refreshReviews } = useReviews();
  const [isProductFormOpen, setIsProductFormOpen] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isArticleFormOpen, setIsArticleFormOpen] = useState(true);
  const [editingArticle, setEditingArticle] = useState(null);
  const [deletingArticle, setDeletingArticle] = useState(null);
  const [deletingReview, setDeletingReview] = useState(null);
  const [previewMedia, setPreviewMedia] = useState(null);
  const [toast, setToast] = useState(null);
  const productFormRef = useRef(null);
  const articleFormRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cData, qData] = await Promise.all([
        apiService.getConsultations(),
        apiService.getQuotes(),
        refreshReviews(),
        refreshProducts(),
        refreshArticles()
      ]);
      setConsultations(cData || []);
      setQuotes(qData || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchData();
    }
  }, [currentUser]);

  // Deep-link support: /admin?tab=articles&edit=<articleId> or /admin?tab=articles&action=new
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const editArticleId = searchParams.get('edit');
    const actionParam = searchParams.get('action');

    if (tabParam && ALLOWED_TABS.includes(tabParam)) {
      setActiveTab(tabParam);
    }

    if (tabParam === 'articles') {
      setIsArticleFormOpen(true);
      if (editArticleId && articles.length > 0) {
        const found = articles.find((a) => a.id === editArticleId || a.slug === editArticleId || a._id === editArticleId);
        if (found) {
          setEditingArticle(found);
          scrollToArticleForm();
        }
      } else if (actionParam === 'new') {
        setEditingArticle(null);
        scrollToArticleForm();
      }
    }
  }, [searchParams, articles]);

  const handleUpdateStatus = async (id, newStatus) => {
    await apiService.updateConsultationStatus(id, newStatus);
    setConsultations((prev) =>
      prev.map((item) => (item._id === id || item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  const handleDeleteConsultation = async (item) => {
    const itemId = item._id || item.id;
    const label = item.fullName || item.name || item.phone || 'yêu cầu này';
    if (!window.confirm(`Xóa yêu cầu tư vấn của "${label}"?`)) return;
    await apiService.deleteConsultation(itemId);
    setConsultations((prev) => prev.filter((c) => (c._id || c.id) !== itemId));
  };

  const handleUpdateQuoteStatus = async (id, newStatus) => {
    await apiService.updateQuoteStatus(id, newStatus);
    setQuotes((prev) =>
      prev.map((item) => (item._id === id || item.id === id ? { ...item, status: newStatus } : item))
    );
    showToast('Đã cập nhật trạng thái đơn hàng.');
  };

  const handleDeleteQuote = async (item) => {
    const itemId = item._id || item.id;
    const label = item.fullName || item.phone || 'đơn hàng này';
    if (!window.confirm(`Xóa đơn hàng của "${label}"?`)) return;
    await apiService.deleteQuote(itemId);
    setQuotes((prev) => prev.filter((q) => (q._id || q.id) !== itemId));
    showToast(`Đã xóa đơn hàng của "${label}".`);
  };

  const scrollToProductForm = () => {
    setTimeout(() => {
      if (productFormRef.current) {
        const y = productFormRef.current.getBoundingClientRect().top + window.scrollY - 24;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }, 60);
  };

  const handleOpenCreateProduct = () => {
    setActiveTab('products');
    setEditingProduct(null);
    setIsProductFormOpen(true);
    scrollToProductForm();
  };

  const handleOpenEditProduct = (product) => {
    setActiveTab('products');
    setEditingProduct(product);
    setIsProductFormOpen(true);
    scrollToProductForm();
  };

  const handleSaveProduct = async (payload) => {
    if (editingProduct) {
      const targetId = editingProduct.id || editingProduct._id;
      await apiService.updateProduct(targetId, payload);
      setEditingProduct(null);
      showToast(`Đã cập nhật sản phẩm "${payload.name}" (${payload.code}).`);
    } else {
      await apiService.createProduct(payload);
      showToast(`Đã thêm sản phẩm mới "${payload.name}" (${payload.code}).`);
    }
  };

  const handleToggleFeatured = async (product) => {
    const targetId = product.id || product._id;
    const nextValue = !product.isFeatured;
    await apiService.updateProduct(targetId, { isFeatured: nextValue });
    showToast(
      nextValue
        ? `Đã đánh dấu nổi bật: ${product.code}`
        : `Đã bỏ nổi bật: ${product.code}`
    );
  };

  const handleConfirmDeleteProduct = async () => {
    if (!deletingProduct) return;
    const targetId = deletingProduct.id || deletingProduct._id;
    const name = deletingProduct.name;
    const code = deletingProduct.code;
    await apiService.deleteProduct(targetId);
    setDeletingProduct(null);
    showToast(`Đã xóa sản phẩm "${name}" (${code}).`);
  };

  const handleConfirmDeleteReview = async () => {
    if (!deletingReview) return;
    const targetId = deletingReview.id || deletingReview._id;
    const authorName = deletingReview.author || 'Khách hàng';
    await apiService.deleteReview(targetId);
    setDeletingReview(null);
    showToast(`Đã xóa đánh giá của "${authorName}".`);
  };

  const scrollToArticleForm = () => {
    setTimeout(() => {
      if (articleFormRef.current) {
        const y = articleFormRef.current.getBoundingClientRect().top + window.scrollY - 24;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }, 60);
  };

  const handleOpenCreateArticle = () => {
    setActiveTab('articles');
    setEditingArticle(null);
    setIsArticleFormOpen(true);
    scrollToArticleForm();
  };

  const handleOpenEditArticle = (article) => {
    setActiveTab('articles');
    setEditingArticle(article);
    setIsArticleFormOpen(true);
    scrollToArticleForm();
  };

  const handleSaveArticle = async (payload) => {
    if (editingArticle) {
      const targetId = editingArticle.id || editingArticle._id;
      await apiService.updateArticle(targetId, payload);
      setEditingArticle(null);
      showToast(`Đã cập nhật bài viết "${payload.title}".`);
    } else {
      await apiService.createArticle(payload);
      showToast(`Đã đăng bài viết mới "${payload.title}".`);
    }
  };

  const handleToggleFeaturedArticle = async (article) => {
    const targetId = article.id || article._id;
    const nextValue = !article.isFeatured;
    await apiService.updateArticle(targetId, { isFeatured: nextValue });
    showToast(
      nextValue
        ? `Đã đánh dấu bài viết nổi bật`
        : `Đã bỏ đánh dấu nổi bật`
    );
  };

  const handleConfirmDeleteArticle = async () => {
    if (!deletingArticle) return;
    const targetId = deletingArticle.id || deletingArticle._id;
    const title = deletingArticle.title;
    await apiService.deleteArticle(targetId);
    setDeletingArticle(null);
    showToast(`Đã xóa bài viết "${title}".`);
  };

  const handleExportData = () => {
    const dataToExport = {
      products,
      consultations,
      quotes,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `REVOX_Admin_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredConsultations = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return consultations.filter((item) => {
      const matchesSearch =
        !q ||
        (item.fullName || item.name || '').toLowerCase().includes(q) ||
        (item.phone || '').includes(q) ||
        (item.carModel || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [consultations, searchQuery, statusFilter]);

  const filteredQuotes = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return quotes.filter((item) => {
      if (!q) return true;
      return (
        (item.fullName || '').toLowerCase().includes(q) ||
        (item.workshopName || '').toLowerCase().includes(q) ||
        (item.city || '').toLowerCase().includes(q) ||
        (item.productCategory || '').toLowerCase().includes(q) ||
        (item.notes || '').toLowerCase().includes(q) ||
        (item.phone || '').includes(q)
      );
    });
  }, [quotes, searchQuery]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return products.filter((item) => {
      const matchesCategory =
        productCategoryFilter === 'all' || item.category === productCategoryFilter;
      const matchesSearch =
        !q ||
        (item.code || '').toLowerCase().includes(q) ||
        (item.name || '').toLowerCase().includes(q) ||
        (item.surfaceType || '').toLowerCase().includes(q) ||
        (item.summary || '').toLowerCase().includes(q) ||
        (item.categoryName || '').toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, searchQuery, productCategoryFilter]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return reviews.filter((item) => {
      const ratingNum = Math.min(5, Math.max(1, Number(item.rating) || 5));
      const matchesRating =
        reviewRatingFilter === 'all' || String(ratingNum) === reviewRatingFilter;
      const matchesSearch =
        !q ||
        (item.author || '').toLowerCase().includes(q) ||
        (item.quote || '').toLowerCase().includes(q) ||
        (item.role || '').toLowerCase().includes(q);
      return matchesRating && matchesSearch;
    });
  }, [reviews, searchQuery, reviewRatingFilter]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return articles.filter((item) => {
      const matchesCategory =
        articleCategoryFilter === 'all' || item.category === articleCategoryFilter;
      const matchesSearch =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.summary || '').toLowerCase().includes(q) ||
        (item.categoryName || '').toLowerCase().includes(q) ||
        (item.author?.name || '').toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [articles, searchQuery, articleCategoryFilter]);

  const pendingConsultationsCount = consultations.filter((c) => c.status === 'pending').length;
  const pendingQuotesCount = quotes.filter((q) => !q.status || q.status === 'pending').length;
  const featuredProductsCount = products.filter((p) => p.isFeatured).length;
  const featuredArticlesCount = articles.filter((a) => a.isFeatured).length;
  const averageReviewRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
    : null;

  const searchPlaceholder =
    activeTab === 'products'
      ? 'Tìm mã SP, tên, bề mặt...'
      : activeTab === 'articles'
      ? 'Tìm tiêu đề, chuyên mục, tác giả...'
      : activeTab === 'quotes'
      ? 'Tìm người liên hệ, garage, SĐT...'
      : activeTab === 'reviews'
      ? 'Tìm tên khách, nội dung đánh giá...'
      : 'Tìm tên, SĐT, dòng xe...';

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setSearchQuery('');
    setIsMobileMenuOpen(false);
    setSearchParams(tab === 'products' ? {} : { tab }, { replace: true });
  };

  const activeTabMeta = {
    products: { label: 'Danh mục sản phẩm', count: products.length },
    articles: { label: 'Quản lý Blog', count: articles.length },
    consultations: { label: 'Yêu cầu tư vấn', count: consultations.length },
    quotes: { label: 'Đơn hàng giỏ hàng', count: quotes.length },
    reviews: { label: 'Đánh giá khách hàng', count: reviews.length }
  }[activeTab] || { label: 'Quản trị REVOX', count: 0 };

  const renderSidebarCards = (isCompact = false) => {
    const labelCls = isCompact
      ? 'text-[11px] font-bold text-slate-500 uppercase tracking-wider leading-tight'
      : 'text-xs font-semibold text-slate-500 uppercase tracking-wider';
    const numCls = isCompact
      ? 'text-[20px] font-black text-slate-900 leading-tight mt-0.5'
      : 'text-2xl font-black text-slate-900 mt-1';
    const subCls = isCompact
      ? 'text-[11.5px] text-slate-400 mt-0.5 leading-snug'
      : 'text-[11px] text-slate-400 mt-0.5';
    const iconBoxCls = isCompact
      ? 'w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0'
      : 'w-12 h-12 rounded-2xl flex items-center justify-center font-bold shrink-0';
    const iconCls = isCompact ? 'w-5 h-5' : 'w-6 h-6';
    const cardPad = isCompact ? 'px-3.5 py-3 rounded-xl' : 'p-5 rounded-2xl';

    return (
      <div className={`flex flex-col ${isCompact ? 'gap-2.5' : 'gap-3'}`}>
        <button
          type="button"
          onClick={() => handleSelectTab('products')}
          className={`w-full text-left bg-white ${cardPad} border shadow-sm flex items-center justify-between transition cursor-pointer ${
            activeTab === 'products'
              ? 'border-revox-red ring-2 ring-red-100'
              : 'border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div>
            <p className={labelCls}>Danh mục sản phẩm</p>
            <p className={numCls}>{products.length}</p>
            <p className={subCls}>{featuredProductsCount} sản phẩm nổi bật</p>
          </div>
          <div className={`${iconBoxCls} bg-red-50 text-revox-red`}>
            <Package className={iconCls} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('articles')}
          className={`w-full text-left bg-white ${cardPad} border shadow-sm flex items-center justify-between transition cursor-pointer ${
            activeTab === 'articles'
              ? 'border-revox-red ring-2 ring-red-100'
              : 'border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div>
            <p className={labelCls}>Quản lý Blog</p>
            <p className={numCls}>{articles.length}</p>
            <p className={subCls}>{featuredArticlesCount} bài viết nổi bật</p>
          </div>
          <div className={`${iconBoxCls} bg-indigo-50 text-indigo-600`}>
            <BookOpen className={iconCls} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('consultations')}
          className={`w-full text-left bg-white ${cardPad} border shadow-sm flex items-center justify-between relative overflow-hidden transition cursor-pointer ${
            activeTab === 'consultations'
              ? 'border-revox-red ring-2 ring-red-100'
              : 'border-red-100 hover:border-red-200'
          }`}
        >
          <div className="absolute top-0 right-0 w-1.5 sm:w-2 h-full bg-revox-red" />
          <div>
            <p className={`${isCompact ? 'text-[11px] font-bold' : 'text-xs font-semibold'} text-revox-red uppercase tracking-wider flex items-center gap-1.5 leading-tight`}>
              <span className="w-2 h-2 rounded-full bg-revox-red animate-ping" />
              Chờ gọi tư vấn
            </p>
            <p className={`${isCompact ? 'text-[20px] leading-tight mt-0.5' : 'text-2xl mt-1'} font-black text-revox-red`}>
              {pendingConsultationsCount}
              <span className="text-[11.5px] sm:text-xs font-bold text-slate-400 ml-1.5">/ {consultations.length} tổng</span>
            </p>
            <p className={subCls}>Cần liên hệ trong 15 phút</p>
          </div>
          <div className={`${iconBoxCls} bg-red-50 text-revox-red`}>
            <PhoneCall className={iconCls} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('quotes')}
          className={`w-full text-left bg-white ${cardPad} border shadow-sm flex items-center justify-between relative overflow-hidden transition cursor-pointer ${
            activeTab === 'quotes'
              ? 'border-revox-red ring-2 ring-red-100'
              : 'border-emerald-100 hover:border-emerald-200'
          }`}
        >
          <div className="absolute top-0 right-0 w-1.5 sm:w-2 h-full bg-emerald-500" />
          <div>
            <p className={`${isCompact ? 'text-[11px] font-bold' : 'text-xs font-semibold'} text-emerald-700 uppercase tracking-wider flex items-center gap-1.5 leading-tight`}>
              {pendingQuotesCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              )}
              Đơn hàng giỏ hàng
            </p>
            <p className={`${isCompact ? 'text-[20px] leading-tight mt-0.5' : 'text-2xl mt-1'} font-black text-slate-900`}>
              {pendingQuotesCount}
              <span className="text-[11.5px] sm:text-xs font-bold text-slate-400 ml-1.5">/ {quotes.length} tổng</span>
            </p>
            <p className={subCls}>Đơn chờ xác nhận & báo giá</p>
          </div>
          <div className={`${iconBoxCls} bg-emerald-50 text-emerald-600`}>
            <ShoppingCart className={iconCls} />
          </div>
        </button>
      </div>
    );
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-4">
          <div className="flex justify-center pb-1">
            <RevoxLogo variant="dark" className="h-8 w-auto" />
          </div>
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-revox-red flex items-center justify-center mx-auto shadow-sm">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Khu Vực Quản Trị Viên</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Vui lòng đăng nhập bằng tài khoản Quản trị để quản lý danh mục sản phẩm, yêu cầu tư vấn và báo giá khách hàng.
          </p>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="w-full py-3.5 rounded-2xl bg-revox-red hover:bg-revox-red-hover text-white text-xs font-black shadow-red-glow transition cursor-pointer"
          >
            Đăng nhập / Đăng ký ngay
          </button>
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            onLoginSuccess={(u) => {
              setCurrentUser(u);
              fetchData();
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-[1440px] mx-auto space-y-6">

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2.5 text-xs font-bold animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast.message}</span>
          </div>
        )}

        {/* Mobile / Tablet Admin Top Bar (< 1024px) with 3-bar Menu Trigger */}
        <div className="lg:hidden flex items-center justify-between gap-3 bg-white px-3.5 py-2.5 rounded-2xl border border-slate-200/80 shadow-sm">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Mở menu quản trị"
            className="inline-flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <span className="relative w-9 h-9 rounded-xl bg-slate-900 group-hover:bg-revox-red text-white flex items-center justify-center transition shrink-0">
              <Menu className="w-5 h-5" />
              {pendingConsultationsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-revox-red ring-2 ring-white" />
              )}
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-none">
                Menu quản trị
              </p>
              <p className="text-[13.5px] font-extrabold text-slate-900 leading-snug mt-0.5">
                {activeTabMeta.label}
              </p>
            </div>
          </button>

          <span className="px-2.5 py-1 rounded-full bg-red-50 text-revox-red text-xs font-extrabold border border-red-100 shrink-0">
            {activeTabMeta.count} mục
          </span>
        </div>

        {/* Mobile / Tablet Slide-In Admin Menu Drawer (< 1024px) */}
        <div
          className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
            isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div
            className="absolute inset-0 bg-slate-900/55 backdrop-blur-xs"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div
            className={`relative w-[86vw] max-w-[330px] h-full bg-[#F8FAFC] shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
              isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            {/* Drawer Header */}
            <div className="px-4 py-3.5 bg-white border-b border-slate-200/80 flex items-center justify-between shrink-0">
              <div className="space-y-1">
                <Link to="/" className="inline-flex items-center" title="Về trang chủ REVOX">
                  <RevoxLogo variant="dark" className="h-5 w-auto" />
                </Link>
                <p className="text-[11px] font-bold text-slate-500">Danh mục quản trị</p>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Đóng menu quản trị"
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-revox-red flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Scrollable Cards */}
            <div className="flex-1 overflow-y-auto p-4">
              {renderSidebarCards(true)}
            </div>

            {/* Drawer Bottom Logout */}
            <div className="p-4 bg-white border-t border-slate-200/80 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  apiService.logout();
                  setCurrentUser(null);
                }}
                className="w-full py-3 px-4 rounded-xl bg-slate-50 hover:bg-red-50 border border-slate-200/80 hover:border-red-200 text-slate-700 hover:text-revox-red text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2-Column Workspace: Left Vertical Sidebar (Desktop >= 1024px) + Right Main Content */}
        <div className="flex flex-col lg:flex-row items-start gap-6">

          {/* Left Vertical Sidebar (Desktop only — 100% unchanged) */}
          <aside className="hidden lg:flex w-full lg:w-72 shrink-0 lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)] flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="bg-white rounded-2xl px-4 py-3.5 border border-slate-200/80 shadow-sm flex items-center justify-between">
                <Link to="/" className="inline-flex items-center" title="Về trang chủ REVOX">
                  <RevoxLogo variant="dark" className="h-6 w-auto" />
                </Link>
                <span className="px-2 py-0.5 rounded-md bg-red-50 text-revox-red text-[10px] font-extrabold uppercase tracking-wider border border-red-100">
                  Admin
                </span>
              </div>
              {renderSidebarCards(false)}
            </div>

            {/* Bottom Logout Button */}
            <button
              type="button"
              onClick={() => {
                apiService.logout();
                setCurrentUser(null);
              }}
              className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-red-50 border border-slate-200/80 hover:border-red-200 text-slate-700 hover:text-revox-red text-xs font-bold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất</span>
            </button>
          </aside>

          {/* Right Main Content */}
          <div className="flex-1 min-w-0 w-full space-y-6">

            {/* Inline Product Form directly on Admin page */}
        {activeTab === 'products' && isProductFormOpen && (
          <div ref={productFormRef}>
            <ProductFormPanel
              initialProduct={editingProduct}
              onSave={handleSaveProduct}
              onCancelEdit={() => setEditingProduct(null)}
              onClosePanel={() => {
                setIsProductFormOpen(false);
                setEditingProduct(null);
              }}
            />
          </div>
        )}

            {/* Inline Blog Article Form directly on Admin page */}
        {activeTab === 'articles' && isArticleFormOpen && (
          <div ref={articleFormRef}>
            <ArticleFormPanel
              initialArticle={editingArticle}
              onSave={handleSaveArticle}
              onCancelEdit={() => setEditingArticle(null)}
              onClosePanel={() => {
                setIsArticleFormOpen(false);
                setEditingArticle(null);
              }}
            />
          </div>
        )}

        {/* Navigation Tabs + Search Bar */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">

            {/* Active Section Title */}
            <div className="flex items-center gap-2">
              {activeTab === 'products' ? (
                <div className="px-4 py-2 rounded-xl text-xs font-bold bg-revox-red text-white shadow-sm inline-flex items-center gap-2">
                  <Package className="w-3.5 h-3.5" />
                  <span>Quản lý sản phẩm ({products.length})</span>
                </div>
              ) : activeTab === 'articles' ? (
                <div className="px-4 py-2 rounded-xl text-xs font-bold bg-revox-red text-white shadow-sm inline-flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Quản lý bài viết Blog ({articles.length})</span>
                </div>
              ) : activeTab === 'consultations' ? (
                <div className="px-4 py-2 rounded-xl text-xs font-bold bg-revox-red text-white shadow-sm inline-flex items-center gap-2">
                  <Users className="w-3.5 h-3.5" />
                  <span>Yêu cầu tư vấn ({consultations.length})</span>
                  {pendingConsultationsCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white text-revox-red font-black">
                      {pendingConsultationsCount}
                    </span>
                  )}
                </div>
              ) : activeTab === 'quotes' ? (
                <div className="px-4 py-2 rounded-xl text-xs font-bold bg-revox-red text-white shadow-sm inline-flex items-center gap-2">
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Đơn hàng giỏ hàng ({quotes.length})</span>
                  {pendingQuotesCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white text-revox-red font-black">
                      {pendingQuotesCount}
                    </span>
                  )}
                </div>
              ) : (
                <div className="px-4 py-2 rounded-xl text-xs font-bold bg-revox-red text-white shadow-sm inline-flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Đánh giá khách hàng ({reviews.length})</span>
                </div>
              )}
            </div>

            {/* Search & Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-4 py-1.5 text-xs rounded-xl bg-slate-100 border border-slate-200 focus:bg-white focus:outline-none focus:border-revox-red w-48 sm:w-60"
                />
              </div>

              {activeTab === 'products' && (
                <select
                  value={productCategoryFilter}
                  onChange={(e) => setProductCategoryFilter(e.target.value)}
                  className="py-1.5 px-3 text-xs rounded-xl bg-slate-100 border border-slate-200 text-slate-700 focus:outline-none cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.count})
                    </option>
                  ))}
                </select>
              )}

              {activeTab === 'articles' && (
                <select
                  value={articleCategoryFilter}
                  onChange={(e) => setArticleCategoryFilter(e.target.value)}
                  className="py-1.5 px-3 text-xs rounded-xl bg-slate-100 border border-slate-200 text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="all">Tất cả chuyên mục ({articles.length})</option>
                  {ARTICLE_CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              )}

              {activeTab === 'consultations' && (
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="py-1.5 px-3 text-xs rounded-xl bg-slate-100 border border-slate-200 text-slate-700 focus:outline-none"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="pending">Chờ gọi điện</option>
                  <option value="contacted">Đã liên hệ</option>
                  <option value="completed">Đã hoàn thành</option>
                </select>
              )}

              {activeTab === 'reviews' && (
                <select
                  value={reviewRatingFilter}
                  onChange={(e) => setReviewRatingFilter(e.target.value)}
                  className="py-1.5 px-3 text-xs rounded-xl bg-slate-100 border border-slate-200 text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="all">Tất cả số sao</option>
                  <option value="5">5 sao</option>
                  <option value="4">4 sao</option>
                  <option value="3">3 sao</option>
                  <option value="2">2 sao</option>
                  <option value="1">1 sao</option>
                </select>
              )}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'products' ? (
            <div className="space-y-3">
              {/* Sub-bar showing filtered count + quick add */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Hiển thị <strong className="text-slate-900">{filteredProducts.length}</strong> / {products.length} sản phẩm
                </span>
                <button
                  type="button"
                  onClick={handleOpenCreateProduct}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-revox-red hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm sản phẩm mới ngay</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                {filteredProducts.length === 0 ? (
                  <div className="py-14 text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <Package className="w-6 h-6" />
                    </div>
                    <p className="text-slate-500 text-xs font-semibold">
                      {products.length === 0
                        ? 'Chưa có sản phẩm nào trong hệ thống. Hãy thêm sản phẩm đầu tiên!'
                        : 'Không tìm thấy sản phẩm nào phù hợp với bộ lọc hiện tại.'}
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenCreateProduct}
                      className="px-4 py-2 rounded-xl bg-revox-red text-white text-xs font-bold hover:bg-revox-red-hover transition cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm sản phẩm mới</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Mobile-Only Compact Product Cards (< 768px) — matching AboutPage mobile style */}
                    <div className="md:hidden space-y-2.5">
                      {filteredProducts.map((product) => {
                        const prodId = product.id || product._id;
                        return (
                          <div
                            key={`mob-prod-${prodId}`}
                            className="p-3 rounded-2xl bg-[#F7F8FA] border border-slate-200/80 space-y-2.5"
                          >
                            <div className="flex items-start gap-3">
                              <div className="relative w-16 h-16 rounded-xl bg-white border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center p-1">
                                <img
                                  src={product.imageUrl || product.image || DEFAULT_PRODUCT_IMAGE}
                                  alt={product.name}
                                  className="w-full h-full object-contain"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = DEFAULT_PRODUCT_IMAGE;
                                  }}
                                />
                                {product.images?.length > 1 && (
                                  <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-slate-900/80 text-white text-[9px] font-bold leading-tight">
                                    +{product.images.length - 1}
                                  </span>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                    <span className="px-1.5 py-0.5 rounded-md bg-red-50 text-revox-red font-mono font-black text-[10px] border border-red-100">
                                      {product.code}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-slate-600 border border-slate-200/80 truncate max-w-[130px]">
                                      {product.categoryName || product.category}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleFeatured(product)}
                                    title={product.isFeatured ? 'Bỏ đánh dấu nổi bật' : 'Đánh dấu sản phẩm nổi bật'}
                                    className={`p-1.5 rounded-lg border shrink-0 cursor-pointer ${
                                      product.isFeatured
                                        ? 'bg-amber-50 border-amber-200 text-amber-500'
                                        : 'bg-white border-slate-200 text-slate-300'
                                    }`}
                                  >
                                    <Star className={`w-3.5 h-3.5 ${product.isFeatured ? 'fill-amber-400' : ''}`} />
                                  </button>
                                </div>

                                <h4 className="font-bold text-[13.5px] text-slate-900 leading-snug line-clamp-2">
                                  {product.name}
                                </h4>
                                {product.specifications?.capacity && (
                                  <p className="text-[11px] text-slate-500 mt-0.5">
                                    Quy cách: {product.specifications.capacity}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="pt-2 border-t border-slate-200/70 flex items-center justify-end gap-1.5">
                              <Link
                                to={`/san-pham/${getProductSlug(product)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold text-[11px] inline-flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Xem</span>
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleOpenEditProduct(product)}
                                className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>Sửa</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingProduct(product)}
                                className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Xóa</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table (>= 768px) — 100% Unchanged */}
                    <table className="hidden md:table w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                          <th className="py-3 px-4">Sản phẩm</th>
                        <th className="py-3 px-4">Danh mục & Bề mặt</th>
                        <th className="py-3 px-4">Giá bán</th>
                        <th className="py-3 px-4">Quy cách</th>
                        <th className="py-3 px-4 text-center">Nổi bật</th>
                        <th className="py-3 px-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {filteredProducts.map((product) => {
                        const prodId = product.id || product._id;
                        return (
                          <tr key={prodId} className="hover:bg-slate-50/80 transition">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3 min-w-[260px]">
                                <div className="relative w-12 h-12 rounded-xl bg-slate-100 border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center p-1">
                                  <img
                                    src={product.imageUrl || product.image || DEFAULT_PRODUCT_IMAGE}
                                    alt={product.name}
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src = DEFAULT_PRODUCT_IMAGE;
                                    }}
                                  />
                                  {product.images?.length > 1 && (
                                    <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-slate-900/80 text-white text-[9px] font-bold leading-tight">
                                      +{product.images.length - 1}
                                    </span>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="px-2 py-0.5 rounded-md bg-red-50 text-revox-red font-mono font-black text-[10px] border border-red-100">
                                      {product.code}
                                    </span>
                                    <span className="font-bold text-slate-900 truncate max-w-[260px]" title={product.name}>
                                      {product.name}
                                    </span>
                                  </div>
                                  <p
                                    className="text-[11px] text-slate-500 mt-1 line-clamp-1 max-w-md"
                                    title={product.summary || product.description}
                                  >
                                    {product.summary || product.description || 'Chưa có mô tả ngắn'}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 min-w-[180px]">
                              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200/80">
                                {product.categoryName || product.category}
                              </span>
                              <p className="text-[11px] text-slate-500 mt-1 line-clamp-1 max-w-[210px]" title={product.surfaceType}>
                                {product.surfaceType || 'Nội thất ô tô'}
                              </p>
                            </td>

                            <td className="py-3.5 px-4 min-w-[125px] whitespace-nowrap">
                              {Number(product.price) > 0 ? (
                                <span className="font-mono font-extrabold text-xs text-revox-red">
                                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(product.price))}
                                </span>
                              ) : (
                                <span className="text-[11px] font-semibold text-slate-400">
                                  Liên hệ
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 min-w-[150px]">
                              <p className="font-semibold text-slate-800 text-[11px]">
                                {product.specifications?.capacity || 'Theo quy cách chuẩn'}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1 max-w-[170px]" title={product.specifications?.base}>
                                {product.specifications?.base || 'Hệ chuyên dụng REVOX'}
                              </p>
                            </td>

                            <td className="py-3.5 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleFeatured(product)}
                                title={product.isFeatured ? 'Bỏ đánh dấu nổi bật' : 'Đánh dấu sản phẩm nổi bật'}
                                className={`p-2 rounded-xl border transition cursor-pointer ${
                                  product.isFeatured
                                    ? 'bg-amber-50 border-amber-200 text-amber-500'
                                    : 'bg-white border-slate-200 text-slate-300 hover:text-amber-400 hover:border-amber-200'
                                }`}
                              >
                                <Star className={`w-4 h-4 ${product.isFeatured ? 'fill-amber-400' : ''}`} />
                              </button>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  to={`/san-pham/${getProductSlug(product)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                                  title="Xem trang sản phẩm"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </Link>

                                <button
                                  type="button"
                                  onClick={() => handleOpenEditProduct(product)}
                                  className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] transition inline-flex items-center gap-1 cursor-pointer"
                                  title="Chỉnh sửa sản phẩm"
                                >
                                  <Pencil className="w-3 h-3" />
                                  <span>Sửa</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setDeletingProduct(product)}
                                  className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-[11px] transition inline-flex items-center gap-1 cursor-pointer"
                                  title="Xóa sản phẩm"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Xóa</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  </>
                )}
              </div>
            </div>
          ) : activeTab === 'articles' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Hiển thị <strong className="text-slate-900">{filteredArticles.length}</strong> / {articles.length} bài viết Blog
                </span>
                <div className="flex items-center gap-3">
                  <Link
                    to="/kien-thuc"
                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-revox-red transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Xem trang Blog</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleOpenCreateArticle}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-revox-red hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Viết bài Blog mới ngay</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                {filteredArticles.length === 0 ? (
                  <div className="py-14 text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <p className="text-slate-500 text-xs font-semibold">
                      {articles.length === 0
                        ? 'Chưa có bài viết nào. Hãy đăng bài viết đầu tiên!'
                        : 'Không tìm thấy bài viết nào phù hợp với bộ lọc hiện tại.'}
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenCreateArticle}
                      className="px-4 py-2 rounded-xl bg-revox-red text-white text-xs font-bold hover:bg-revox-red-hover transition cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm bài viết mới</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Mobile-Only Compact Article Cards (< 768px) — matching AboutPage mobile style */}
                    <div className="md:hidden space-y-2.5">
                      {filteredArticles.map((article) => {
                        const rowKey = article.id || article._id;
                        const coverImg = article.image || '/images/blog/blog-04.jpg';
                        return (
                          <div
                            key={`mob-art-${rowKey}`}
                            className="p-3 rounded-2xl bg-[#F7F8FA] border border-slate-200/80 space-y-2.5"
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-[82px] h-[64px] rounded-xl overflow-hidden bg-slate-200 border border-slate-200 shrink-0">
                                <img
                                  src={coverImg}
                                  alt={article.title}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = '/images/blog/blog-04.jpg';
                                  }}
                                />
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                  <span className="text-[10.5px] font-bold text-revox-red">
                                    {article.publishedAt || 'Mới đăng'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleFeaturedArticle(article)}
                                    title={article.isFeatured ? 'Bỏ đánh dấu nổi bật' : 'Đánh dấu bài viết nổi bật'}
                                    className={`p-1 rounded-lg border shrink-0 cursor-pointer ${
                                      article.isFeatured
                                        ? 'bg-amber-50 border-amber-200 text-amber-500'
                                        : 'bg-white border-slate-200 text-slate-300'
                                    }`}
                                  >
                                    <Star className={`w-3.5 h-3.5 ${article.isFeatured ? 'fill-amber-500' : ''}`} />
                                  </button>
                                </div>

                                <h4 className="font-bold text-[13.5px] text-slate-900 leading-snug line-clamp-2">
                                  {article.title}
                                </h4>
                                <p className="text-[11.5px] text-slate-500 mt-0.5 line-clamp-1">
                                  {article.summary || 'Chưa có tóm tắt'}
                                </p>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-slate-200/70 flex items-center justify-end gap-1.5">
                              <Link
                                to={`/kien-thuc/${article.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-[11px] inline-flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Xem</span>
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleOpenEditArticle(article)}
                                className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>Sửa</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingArticle(article)}
                                className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Xóa</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table (>= 768px) — 100% Unchanged */}
                    <table className="hidden md:table w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                          <th className="py-3 px-4">Bài viết</th>
                        <th className="py-3 px-4">Chuyên mục</th>
                        <th className="py-3 px-4">Tác giả &amp; Ngày đăng</th>
                        <th className="py-3 px-4 text-center">Nổi bật</th>
                        <th className="py-3 px-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredArticles.map((article) => {
                        const rowKey = article.id || article._id;
                        const coverImg = article.image || '/images/blog/blog-04.jpg';
                        return (
                          <tr key={rowKey} className="hover:bg-slate-50/70 transition">
                            <td className="py-3.5 px-4 min-w-[280px]">
                              <div className="flex items-center gap-3">
                                <div className="w-16 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                  <img
                                    src={coverImg}
                                    alt={article.title}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src = '/images/blog/blog-04.jpg';
                                    }}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-900 line-clamp-1 max-w-md" title={article.title}>
                                    {article.title}
                                  </p>
                                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1 max-w-md" title={article.summary}>
                                    {article.summary || 'Chưa có tóm tắt'}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 min-w-[160px]">
                              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-revox-red border border-red-100">
                                {article.categoryName || article.category}
                              </span>
                              <p className="text-[10px] text-slate-400 mt-1">
                                {article.readTime || '5 phút đọc'}
                              </p>
                            </td>

                            <td className="py-3.5 px-4 min-w-[160px]">
                              <p className="font-semibold text-slate-800 text-[11px]">
                                {article.author?.name || 'Đội Kỹ Thuật REVOX'}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                {article.publishedAt || 'Mới đăng'}
                              </p>
                            </td>

                            <td className="py-3.5 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleFeaturedArticle(article)}
                                title={article.isFeatured ? 'Bỏ đánh dấu nổi bật' : 'Đánh dấu bài viết nổi bật'}
                                className={`p-2 rounded-xl border transition cursor-pointer ${
                                  article.isFeatured
                                    ? 'bg-amber-50 border-amber-200 text-amber-500'
                                    : 'bg-white border-slate-200 text-slate-300 hover:text-amber-400 hover:border-amber-200'
                                }`}
                              >
                                <Star className={`w-3.5 h-3.5 ${article.isFeatured ? 'fill-amber-500' : ''}`} />
                              </button>
                            </td>

                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  to={`/kien-thuc/${article.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition inline-flex items-center gap-1"
                                  title="Xem bài viết trên website"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>Xem</span>
                                </Link>

                                <button
                                  type="button"
                                  onClick={() => handleOpenEditArticle(article)}
                                  className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] transition inline-flex items-center gap-1 cursor-pointer"
                                  title="Chỉnh sửa bài viết"
                                >
                                  <Pencil className="w-3 h-3" />
                                  <span>Sửa</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setDeletingArticle(article)}
                                  className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-[11px] transition inline-flex items-center gap-1 cursor-pointer"
                                  title="Xóa bài viết"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Xóa</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  </>
                )}
              </div>
            </div>
          ) : activeTab === 'consultations' ? (
            <div className="overflow-x-auto">
              {filteredConsultations.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Không tìm thấy yêu cầu tư vấn nào phù hợp.
                </div>
              ) : (
                <>
                  {/* Mobile-Only Compact Consultation Cards (< 768px) — matching AboutPage mobile style */}
                  <div className="md:hidden space-y-2.5">
                    {filteredConsultations.map((item) => {
                      const itemId = item._id || item.id;
                      return (
                        <div
                          key={`mob-cns-${itemId}`}
                          className="p-3.5 rounded-2xl bg-[#F7F8FA] border border-slate-200/80 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="font-extrabold text-[14px] text-slate-900 leading-snug truncate">
                                {item.fullName || item.name || 'Khách vãng lai'}
                              </h4>
                              <span className="text-[10.5px] text-slate-400">
                                {new Date(item.createdAt).toLocaleString('vi-VN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  day: '2-digit',
                                  month: '2-digit'
                                })}
                              </span>
                            </div>

                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                item.status === 'pending'
                                  ? 'bg-red-100 text-red-700 border border-red-200'
                                  : item.status === 'contacted'
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'bg-green-100 text-green-800 border border-green-200'
                              }`}
                            >
                              {item.status === 'pending' ? 'Chờ gọi' : item.status === 'contacted' ? 'Đã liên hệ' : 'Hoàn thành'}
                            </span>
                          </div>

                          <div className="space-y-1 text-[12px]">
                            <a
                              href={`tel:${item.phone}`}
                              className="inline-flex items-center gap-1.5 font-mono font-bold text-revox-red bg-white px-2.5 py-1 rounded-lg border border-red-100"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              <span>{item.phone}</span>
                            </a>
                            <div className="font-semibold text-slate-800 flex items-center gap-1.5 pt-1">
                              <Car className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">{item.carModel || 'Chưa rõ xe'}</span>
                              {item.serviceNeed && (
                                <span className="text-slate-400 font-normal truncate">· {item.serviceNeed}</span>
                              )}
                            </div>
                            {item.notes && (
                              <p className="text-[12px] text-slate-600 leading-snug bg-white/80 rounded-xl p-2 border border-slate-200/60">
                                {item.notes}
                              </p>
                            )}
                          </div>

                          <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
                            <select
                              value={item.status}
                              onChange={(e) => handleUpdateStatus(itemId, e.target.value)}
                              className="flex-1 text-[12px] font-bold py-1.5 px-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 cursor-pointer"
                            >
                              <option value="pending">Chờ gọi</option>
                              <option value="contacted">Đã gọi</option>
                              <option value="completed">Đã chốt</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDeleteConsultation(item)}
                              className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 font-bold text-[11.5px] inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table (>= 768px) — 100% Unchanged */}
                  <table className="hidden md:table w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                        <th className="py-3 px-4">Thời gian</th>
                      <th className="py-3 px-4">Khách hàng</th>
                      <th className="py-3 px-4">Số điện thoại</th>
                      <th className="py-3 px-4">Dòng xe & Dịch vụ</th>
                      <th className="py-3 px-4">Ghi chú</th>
                      <th className="py-3 px-4 text-center">Trạng thái</th>
                      <th className="py-3 px-4 text-center">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredConsultations.map((item) => {
                      const itemId = item._id || item.id;
                      return (
                        <tr key={itemId} className="hover:bg-slate-50/70 transition">
                          <td className="py-3.5 px-4 text-[11px] text-slate-400 whitespace-nowrap">
                            {new Date(item.createdAt).toLocaleString('vi-VN', {
                              hour: '2-digit',
                              minute: '2-digit',
                              day: '2-digit',
                              month: '2-digit'
                            })}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-900">
                            {item.fullName || item.name || 'Khách vãng lai'}
                          </td>
                          <td className="py-3.5 px-4">
                            <a
                              href={`tel:${item.phone}`}
                              className="font-mono font-bold text-revox-red hover:underline inline-flex items-center gap-1"
                            >
                              <PhoneCall className="w-3 h-3" />
                              <span>{item.phone}</span>
                            </a>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-800 flex items-center gap-1">
                              <Car className="w-3 h-3 text-slate-400" />
                              <span>{item.carModel || 'Chưa rõ xe'}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {item.serviceNeed}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 max-w-xs text-[11px] text-slate-600 truncate" title={item.notes}>
                            {item.notes || 'Không có ghi chú'}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              item.status === 'pending'
                                ? 'bg-red-100 text-red-700 border border-red-200'
                                : item.status === 'contacted'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-green-100 text-green-800 border border-green-200'
                            }`}>
                              {item.status === 'pending' ? 'Chờ gọi điện' : item.status === 'contacted' ? 'Đã liên hệ' : 'Hoàn thành'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <div className="inline-flex items-center gap-1.5">
                              <select
                                value={item.status}
                                onChange={(e) => handleUpdateStatus(itemId, e.target.value)}
                                className="text-[11px] font-bold py-1 px-2 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer"
                              >
                                <option value="pending">Chờ gọi</option>
                                <option value="contacted">Đã gọi</option>
                                <option value="completed">Đã chốt</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleDeleteConsultation(item)}
                                title="Xóa yêu cầu tư vấn này"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                </>
              )}
            </div>
          ) : activeTab === 'quotes' ? (
            <div className="overflow-x-auto">
              {filteredQuotes.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Chưa có đơn hàng giỏ hàng hoặc yêu cầu báo giá nào.
                </div>
              ) : (
                <>
                  {/* Mobile Order Cards */}
                  <div className="md:hidden divide-y divide-slate-100">
                    {filteredQuotes.map((q) => {
                      const qId = q._id || q.id;
                      const currentStatus = q.status || 'pending';
                      const orderInfo = parseOrderSummary(q);
                      return (
                        <div key={qId} className="p-4 space-y-2.5 bg-white">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-slate-900 truncate">
                                {q.fullName || 'Khách đặt hàng'}
                              </p>
                              <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 flex-wrap">
                                <a
                                  href={`tel:${q.phone}`}
                                  className="font-mono font-bold text-revox-red hover:underline"
                                >
                                  {q.phone}
                                </a>
                                {q.city && <span>• {q.city}</span>}
                              </div>
                            </div>
                            <span className="text-[10.5px] text-slate-400 whitespace-nowrap shrink-0">
                              {q.createdAt
                                ? new Date(q.createdAt).toLocaleString('vi-VN', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    day: '2-digit',
                                    month: '2-digit'
                                  })
                                : ''}
                            </span>
                          </div>

                          <div className="space-y-1">
                            {orderInfo.items.length > 0 ? (
                              orderInfo.items.map((item, idx) => (
                                <p key={idx} className="text-xs font-bold text-slate-900 leading-snug">
                                  {item.name}
                                  {item.qty > 1 && (
                                    <span className="font-mono text-slate-500 font-semibold ml-1.5">
                                      × {item.qty}
                                    </span>
                                  )}
                                </p>
                              ))
                            ) : (
                              <p className="text-xs font-bold text-slate-900">
                                {q.productCategory || 'Đơn hàng'}
                              </p>
                            )}
                            <p className="text-xs font-mono font-extrabold text-revox-red">
                              {orderInfo.priceText}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <select
                              value={currentStatus}
                              onChange={(e) => handleUpdateQuoteStatus(qId, e.target.value)}
                              className={`text-[11px] font-bold px-2.5 py-1.5 rounded-xl border focus:outline-none cursor-pointer ${
                                currentStatus === 'pending'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : currentStatus === 'quoted'
                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                  : currentStatus === 'dealing'
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                  : currentStatus === 'closed'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-500 border-slate-200'
                              }`}
                            >
                              <option value="pending">Chờ xác nhận</option>
                              <option value="quoted">Đã xác nhận</option>
                              <option value="dealing">Đang giao hàng</option>
                              <option value="closed">Hoàn thành</option>
                              <option value="cancelled">Đã hủy</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => handleDeleteQuote(q)}
                              className="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Order Table */}
                  <table className="hidden md:table w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                        <th className="py-3 px-4">Thời gian</th>
                        <th className="py-3 px-4">Khách hàng & SĐT</th>
                        <th className="py-3 px-4">Khu vực</th>
                        <th className="py-3 px-4">Chi tiết đơn hàng</th>
                        <th className="py-3 px-4">Trạng thái</th>
                        <th className="py-3 px-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {filteredQuotes.map((q) => {
                        const qId = q._id || q.id;
                        const currentStatus = q.status || 'pending';
                        const orderInfo = parseOrderSummary(q);
                        return (
                          <tr key={qId} className="hover:bg-slate-50/70 transition align-top">
                            <td className="py-3.5 px-4 text-[11px] text-slate-400 whitespace-nowrap">
                              {q.createdAt
                                ? new Date(q.createdAt).toLocaleString('vi-VN', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric'
                                  })
                                : '—'}
                            </td>
                            <td className="py-3.5 px-4 min-w-[170px]">
                              <p className="font-bold text-slate-900">{q.fullName || 'Khách đặt hàng'}</p>
                              <a
                                href={`tel:${q.phone}`}
                                className="inline-block font-mono font-bold text-revox-red hover:underline mt-0.5"
                              >
                                {q.phone}
                              </a>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                              {q.city || 'Toàn quốc'}
                            </td>
                            <td className="py-3.5 px-4 min-w-[240px] max-w-[380px]">
                              <div className="space-y-1">
                                {orderInfo.items.length > 0 ? (
                                  orderInfo.items.map((item, idx) => (
                                    <p key={idx} className="text-xs font-bold text-slate-900 leading-snug">
                                      {item.name}
                                      {item.qty > 1 && (
                                        <span className="font-mono text-slate-500 font-semibold ml-1.5">
                                          × {item.qty}
                                        </span>
                                      )}
                                    </p>
                                  ))
                                ) : (
                                  <p className="text-xs font-bold text-slate-900">
                                    {q.productCategory || 'Đơn hàng'}
                                  </p>
                                )}
                                <p className="text-xs font-mono font-extrabold text-revox-red">
                                  {orderInfo.priceText}
                                </p>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <select
                                value={currentStatus}
                                onChange={(e) => handleUpdateQuoteStatus(qId, e.target.value)}
                                className={`text-[11px] font-bold px-2.5 py-1.5 rounded-xl border focus:outline-none cursor-pointer ${
                                  currentStatus === 'pending'
                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                    : currentStatus === 'quoted'
                                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                                    : currentStatus === 'dealing'
                                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                    : currentStatus === 'closed'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-slate-100 text-slate-500 border-slate-200'
                                }`}
                              >
                                <option value="pending">Chờ xác nhận</option>
                                <option value="quoted">Đã xác nhận</option>
                                <option value="dealing">Đang giao hàng</option>
                                <option value="closed">Hoàn thành</option>
                                <option value="cancelled">Đã hủy</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleDeleteQuote(q)}
                                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-[11px] transition inline-flex items-center gap-1 cursor-pointer"
                                title="Xóa đơn hàng"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Xóa</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {filteredReviews.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Chưa có đánh giá nào từ khách hàng.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                      <th className="py-3 px-4">Thời gian</th>
                      <th className="py-3 px-4">Khách hàng</th>
                      <th className="py-3 px-4">Số sao</th>
                      <th className="py-3 px-4">Nội dung đánh giá</th>
                      <th className="py-3 px-4">Ảnh / Video</th>
                      <th className="py-3 px-4 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredReviews.map((review) => {
                      const starCount = Math.min(5, Math.max(1, Number(review.rating) || 5));
                      const mediaItems = Array.isArray(review.media) ? review.media.filter((m) => m?.url) : [];
                      return (
                        <tr key={review._id || review.id} className="hover:bg-slate-50/70 transition align-top">
                          <td className="py-3.5 px-4 text-[11px] text-slate-400 whitespace-nowrap">
                            {review.createdAt
                              ? new Date(review.createdAt).toLocaleString('vi-VN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric'
                                })
                              : '—'}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0 uppercase">
                                {(review.author || 'K').charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">{review.author}</p>
                                <p className="text-[11px] text-slate-400">{review.role || 'Khách hàng REVOX'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    s <= starCount
                                      ? 'text-amber-500 fill-amber-500'
                                      : 'text-slate-200 fill-slate-200'
                                  }`}
                                />
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                              "{review.quote}"
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            {mediaItems.length === 0 ? (
                              <span className="text-[11px] text-slate-400">Không có</span>
                            ) : (
                              <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                                {mediaItems.map((m, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setPreviewMedia(m)}
                                    className="relative w-11 h-11 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 hover:border-revox-red transition cursor-pointer shrink-0"
                                    title={m.type === 'video' ? 'Xem video' : 'Xem ảnh'}
                                  >
                                    {m.type === 'video' ? (
                                      <>
                                        <video
                                          src={m.url}
                                          muted
                                          playsInline
                                          preload="metadata"
                                          className="w-full h-full object-cover"
                                        />
                                        <span className="absolute inset-0 bg-black/35 flex items-center justify-center">
                                          <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                                        </span>
                                      </>
                                    ) : (
                                      <img
                                        src={m.url}
                                        alt={`Media ${idx + 1}`}
                                        className="w-full h-full object-cover"
                                      />
                                    )}
                                  </button>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setDeletingReview(review)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-revox-red text-revox-red hover:text-white font-bold text-[11px] transition cursor-pointer"
                              title="Xóa đánh giá này"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
          </div>
        </div>
      </div>

      {/* Delete Product Confirmation Modal */}
      {deletingProduct && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeletingProduct(null);
          }}
        >
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-revox-red flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">Xác nhận xóa sản phẩm</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Bạn có chắc chắn muốn xóa sản phẩm{' '}
                  <strong className="text-slate-900">{deletingProduct.name}</strong>{' '}
                  (<span className="font-mono text-revox-red">{deletingProduct.code}</span>)? Sản phẩm sẽ lập tức ẩn khỏi trang Danh mục.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteProduct}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-revox-red hover:bg-revox-red-hover text-white shadow-red-glow transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa sản phẩm</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Article Confirmation Modal */}
      {deletingArticle && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeletingArticle(null);
          }}
        >
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-revox-red flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">Xác nhận xóa bài viết</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Bạn có chắc chắn muốn xóa bài viết{' '}
                  <strong className="text-slate-900">{deletingArticle.title}</strong>? Bài viết sẽ lập tức ẩn khỏi trang Kiến thức &amp; Tài liệu.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingArticle(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteArticle}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-revox-red hover:bg-revox-red-hover text-white shadow-red-glow transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa bài viết</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Review Confirmation Modal */}
      {deletingReview && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeletingReview(null);
          }}
        >
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-revox-red flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">Xác nhận xóa đánh giá</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Bạn có chắc chắn muốn xóa đánh giá của{' '}
                  <strong className="text-slate-900">{deletingReview.author}</strong>? Hành động này không thể hoàn tác.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingReview(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteReview}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-revox-red hover:bg-revox-red-hover text-white shadow-red-glow transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa đánh giá</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Media Lightbox Preview (Review Photos & Videos) */}
      {previewMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewMedia(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewMedia(null)}
            aria-label="Đóng xem trước"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-revox-red text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="max-w-4xl max-h-[85vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {previewMedia.type === 'video' ? (
              <video
                src={previewMedia.url}
                controls
                autoPlay
                playsInline
                className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl bg-black"
              />
            ) : (
              <img
                src={previewMedia.url}
                alt="Xem ảnh đánh giá khách hàng"
                className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl object-contain"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
