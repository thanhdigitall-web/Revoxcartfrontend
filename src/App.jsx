import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RootLayout } from './layouts/RootLayout';
import { HomePage } from './pages/Home/HomePage';
import { RevoxInteriorStudio } from './components/studio3d/RevoxInteriorStudio';
import { AboutPage } from './pages/About/AboutPage';
import { ProductsPage } from './pages/Products/ProductsPage';
import { ProductDetailPage } from './pages/Products/ProductDetailPage';
import { SolutionsPage } from './pages/Solutions/SolutionsPage';
import { ProjectsPage } from './pages/Projects/ProjectsPage';
import { ProjectDetailPage } from './pages/Projects/ProjectDetailPage';
import { KnowledgePage } from './pages/Knowledge/KnowledgePage';
import { ArticleDetailPage } from './pages/Knowledge/ArticleDetailPage';
import { PricingPage } from './pages/Pricing/PricingPage';
import { ContactPage } from './pages/Contact/ContactPage';
import { CartPage } from './pages/Cart/CartPage';
import { AdminDashboardPage } from './pages/Admin/AdminDashboardPage';
import { CartProvider } from './context/CartContext';
import { RouteSeo } from './components/common/RouteSeo';

export function App() {
  return (
    <CartProvider>
      <RouteSeo />
      <Routes>
      {/* 1. Primary Website Root with REVOX Premium Automotive Interior Painting Hero */}
      <Route path="/" element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="gioi-thieu" element={<AboutPage />} />
        <Route path="san-pham" element={<ProductsPage />} />
        <Route path="san-pham/:id" element={<ProductDetailPage />} />
        <Route path="giai-phap" element={<SolutionsPage />} />
        <Route path="du-an" element={<ProjectsPage />} />
        <Route path="du-an/:id" element={<ProjectDetailPage />} />
        <Route path="kien-thuc" element={<KnowledgePage />} />
        <Route path="kien-thuc/:id" element={<ArticleDetailPage />} />
        <Route path="bao-gia" element={<PricingPage />} />
        <Route path="lien-he" element={<ContactPage />} />
        <Route path="gio-hang" element={<CartPage />} />
      </Route>

      {/* 2. Standalone Admin Portal (no storefront navbar/footer) */}
      <Route path="/admin" element={<AdminDashboardPage />} />

      {/* 3. Standalone Interactive Interior Refinishing Studio */}
      <Route path="/studio" element={<RevoxInteriorStudio />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </CartProvider>
  );
}

export default App;
