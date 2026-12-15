import React, { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { X, ChevronRight, ChevronDown, LogOut, ShoppingCart, ShieldCheck } from 'lucide-react';
import { RevoxLogo } from '../components/common/RevoxLogo';
import { apiService, getCategorySlug, resolveCategoryFromUrl } from '../services/apiService';
import { useCart } from '../context/CartContext';

export const MobileDrawer = ({ isOpen, onClose }) => {
  const { totalItems } = useCart();
  const location = useLocation();
  const activeCat = resolveCategoryFromUrl(new URLSearchParams(location.search).get('cat'));
  const [currentUser, setCurrentUser] = useState(() => apiService.getCurrentUser());
  const [productCategories, setProductCategories] = useState(() => apiService.getProductCategoryOptions());
  const [isProductsOpen, setIsProductsOpen] = useState(
    location.pathname.startsWith('/san-pham')
  );

  useEffect(() => {
    const syncUser = () => setCurrentUser(apiService.getCurrentUser());
    const syncCats = () => setProductCategories(apiService.getProductCategoryOptions());
    syncUser();
    syncCats();
    window.addEventListener('revox:auth-changed', syncUser);
    window.addEventListener('revox:products-updated', syncCats);
    return () => {
      window.removeEventListener('revox:auth-changed', syncUser);
      window.removeEventListener('revox:products-updated', syncCats);
    };
  }, []);

  useEffect(() => {
    if (location.pathname.startsWith('/san-pham')) {
      setIsProductsOpen(true);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const navLinks = [
    { name: 'Trang chủ', path: '/' },
    { name: 'Sản phẩm', path: '/san-pham' },
    { name: 'Về chúng tôi', path: '/gioi-thieu' },
    { name: 'Blog', path: '/kien-thuc' },
    { name: 'Liên hệ', path: '/lien-he' },
  ];

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 lg:hidden overflow-hidden transition-[visibility] duration-300 ${
        isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ease-out ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      {/* Drawer panel: slides in from right to left */}
      <div
        className={`fixed inset-y-0 right-0 max-w-xs w-full bg-white shadow-2xl flex flex-col z-10 will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-revox-neutral-border flex items-center justify-between">
          <Link to="/" onClick={onClose} className="flex items-center">
            <RevoxLogo variant="dark" className="h-7 w-auto" />
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-revox-light text-revox-neutral-dark hover:text-revox-dark transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Navigation Links (synced 1:1 with Desktop Navbar) */}
        <div className="flex-1 overflow-y-auto p-5 space-y-1">
          {navLinks.map((link) => {
            const isActive =
              location.pathname === link.path ||
              (link.path !== '/' && location.pathname.startsWith(link.path));

            if (link.path === '/san-pham') {
              return (
                <div key={link.path} className="space-y-1">
                  <div
                    className={`flex items-center justify-between rounded-xl transition-colors ${
                      isActive
                        ? 'bg-revox-red-light text-revox-red border-l-4 border-revox-red'
                        : 'text-revox-dark hover:bg-revox-light'
                    }`}
                  >
                    <NavLink
                      to={link.path}
                      onClick={onClose}
                      className="flex-1 px-4 py-3 text-sm font-semibold"
                    >
                      {link.name}
                    </NavLink>
                    <button
                      type="button"
                      onClick={() => setIsProductsOpen((prev) => !prev)}
                      aria-label="Mở rộng danh mục sản phẩm"
                      aria-expanded={isProductsOpen}
                      className="p-3 rounded-r-xl transition-colors"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isProductsOpen ? 'rotate-180' : ''
                        } ${isActive ? 'text-revox-red' : 'text-revox-neutral'}`}
                      />
                    </button>
                  </div>

                  {/* 4 Product Category Sub-items */}
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-out ${
                      isProductsOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="pl-4 pr-1 py-1 space-y-1">
                      {productCategories.map((cat) => {
                        const isCatActive =
                          location.pathname === '/san-pham' && activeCat === cat.id;
                        return (
                          <Link
                            key={cat.id}
                            to={`/san-pham?cat=${getCategorySlug(cat.id)}`}
                            onClick={onClose}
                            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                              isCatActive
                                ? 'bg-revox-red text-white shadow-sm'
                                : 'text-revox-dark/80 hover:text-revox-red hover:bg-revox-light'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isCatActive ? 'bg-white' : 'bg-revox-red/70'
                                }`}
                              />
                              <span>{cat.name}</span>
                            </span>
                            <ChevronRight
                              className={`w-3.5 h-3.5 ${
                                isCatActive ? 'text-white' : 'text-revox-neutral'
                              }`}
                            />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={onClose}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-revox-red-light text-revox-red border-l-4 border-revox-red'
                    : 'text-revox-dark hover:bg-revox-light'
                }`}
              >
                <span>{link.name}</span>
                <ChevronRight className={`w-4 h-4 ${isActive ? 'text-revox-red' : 'text-revox-neutral'}`} />
              </NavLink>
            );
          })}

          {/* Shopping Cart & Admin Account Quick Links */}
          <div className="pt-3 mt-3 border-t border-revox-neutral-border/70 space-y-2">
            <Link
              to="/gio-hang"
              onClick={onClose}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold text-revox-dark bg-revox-light hover:bg-revox-red-light hover:text-revox-red transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <ShoppingCart className="w-4 h-4 text-revox-red" />
                <span>Giỏ hàng của bạn</span>
              </span>
              <span className="inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full bg-revox-red text-white text-[11px] font-black">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            </Link>

            {currentUser && (!currentUser.role || String(currentUser.role).toLowerCase() === 'admin') && (
              <Link
                to="/admin"
                onClick={onClose}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold text-revox-dark bg-revox-light hover:bg-revox-red-light hover:text-revox-red transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shrink-0" />
                  <ShieldCheck className="w-4 h-4 text-revox-red shrink-0" />
                  <span className="truncate">Trang Quản Trị (Admin)</span>
                </span>
                <ChevronRight className="w-4 h-4 text-revox-neutral shrink-0" />
              </Link>
            )}
          </div>
        </div>

        {/* Bottom Corner Logout Button (only when signed in) */}
        {currentUser && (
          <div className="px-5 py-4 border-t border-revox-neutral-border/70 flex justify-end">
            <button
              type="button"
              onClick={() => {
                apiService.logout();
                setCurrentUser(null);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 active:scale-95 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

