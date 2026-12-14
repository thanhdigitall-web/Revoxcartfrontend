import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Tên miền chính của website (dùng cho canonical, og:url)
export const SITE_URL = 'https://revox.vn';
const BRAND = 'REVOX';
const DEFAULT_TITLE = 'REVOX | Sơn Nội Thất Ô Tô & Giải Pháp Phục Hồi Chuyên Nghiệp';
const DEFAULT_DESC =
  'Thương hiệu sơn da, sơn nhựa nội thất ô tô và vật tư phục hồi cao cấp REVOX. Giải pháp chuyển giao công nghệ cho Garage, Detailing Studio và kỹ thuật viên chuyên nghiệp.';

// Tiêu đề & mô tả riêng cho từng trang
const ROUTE_META = {
  '/': { title: DEFAULT_TITLE, desc: DEFAULT_DESC },
  '/gioi-thieu': {
    title: `Giới thiệu ${BRAND} | Thương hiệu sơn & phục hồi nội thất ô tô`,
    desc: 'Câu chuyện thương hiệu REVOX, năng lực R&D, đội ngũ kỹ thuật và cam kết chất lượng trong lĩnh vực sơn và phục hồi nội thất ô tô.',
  },
  '/san-pham': {
    title: `Sản phẩm ${BRAND} | Sơn da, sơn nhựa, vật tư phục hồi nội thất ô tô`,
    desc: 'Danh mục sơn da, sơn nhựa, dung dịch phục hồi và dụng cụ thi công nội thất ô tô REVOX. Hệ gốc nước, chuẩn OEM, đầy đủ tài liệu SDS.',
  },
  '/giai-phap': {
    title: `Giải pháp ${BRAND} cho Garage, Detailing Studio & kỹ thuật viên`,
    desc: 'Giải pháp phục hồi nội thất ô tô trọn gói cho Garage, Detailing Studio và kỹ thuật viên: quy trình chuẩn, đào tạo, combo vật tư.',
  },
  '/du-an': {
    title: `Dự án thực tế | Phục hồi nội thất ô tô cùng ${BRAND}`,
    desc: 'Hình ảnh trước/sau các ca phục hồi ghế da, táp-lô, nội thất xe sang thực hiện với hệ sơn REVOX.',
  },
  '/kien-thuc': {
    title: `Kiến thức & cẩm nang kỹ thuật | ${BRAND}`,
    desc: 'Cẩm nang kỹ thuật sơn da, xử lý nhựa lão hóa, pha màu OEM và kinh nghiệm detailing nội thất ô tô từ chuyên gia REVOX.',
  },
  '/bao-gia': {
    title: `Báo giá sơn & vật tư phục hồi nội thất ô tô | ${BRAND}`,
    desc: 'Bảng giá sản phẩm và các gói chuyển giao công nghệ REVOX. Gửi yêu cầu để nhận báo giá chi tiết trong 15 phút.',
  },
  '/lien-he': {
    title: `Liên hệ ${BRAND} | Hotline tư vấn kỹ thuật`,
    desc: 'Liên hệ REVOX để được tư vấn chọn sản phẩm, báo giá và hỗ trợ kỹ thuật phục hồi nội thất ô tô.',
  },
  '/gio-hang': { title: `Giỏ hàng | ${BRAND}`, desc: DEFAULT_DESC, noindex: true },
  '/admin': { title: `Quản trị | ${BRAND}`, desc: DEFAULT_DESC, noindex: true },
  '/studio': { title: `Studio phối màu nội thất 3D | ${BRAND}`, desc: DEFAULT_DESC },
};

const setMeta = (selector, attr, key, value) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
};

const setCanonical = (href) => {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

const applyMeta = ({ title, desc, url, noindex }) => {
  document.title = title;
  setMeta('meta[name="description"]', 'name', 'description', desc);
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
  setMeta('meta[property="og:url"]', 'property', 'og:url', url);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', desc);
  setMeta('meta[name="twitter:url"]', 'name', 'twitter:url', url);
  setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
  setCanonical(url);
};

/**
 * Cập nhật title, description, canonical, og:url theo từng trang.
 * Trang chi tiết (sản phẩm, dự án, bài viết) lấy tiêu đề từ thẻ H1 sau khi dữ liệu tải xong.
 */
export const RouteSeo = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const clean = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
    const url = `${SITE_URL}${clean === '/' ? '/' : clean}`;
    const base = '/' + (clean.split('/')[1] || '');
    const isDetail = clean.split('/').filter(Boolean).length > 1;
    const meta = ROUTE_META[isDetail ? '' : clean] || ROUTE_META[base] || { title: DEFAULT_TITLE, desc: DEFAULT_DESC };

    applyMeta({ ...meta, url });
    if (!isDetail) return undefined;

    // Trang chi tiết: đợi nội dung render rồi lấy H1 làm tiêu đề
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      const h1 = document.querySelector('main h1, h1');
      const text = h1?.textContent?.replace(/\s+/g, ' ').trim();
      if (text && text.length > 2) {
        const firstP = h1.parentElement?.querySelector('p')?.textContent?.replace(/\s+/g, ' ').trim();
        applyMeta({
          title: `${text} | ${BRAND}`,
          desc: firstP && firstP.length > 40 ? firstP.slice(0, 160) : (ROUTE_META[base]?.desc || DEFAULT_DESC),
          url,
        });
        clearInterval(timer);
      } else if (tries > 20) {
        clearInterval(timer);
      }
    }, 300);
    return () => clearInterval(timer);
  }, [pathname]);

  return null;
};

export default RouteSeo;
