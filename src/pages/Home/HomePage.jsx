import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { HeroBanner } from './components/HeroBanner';
import { WhyRecolorSection } from './components/WhyRecolorSection';
import { AboutSection } from './components/AboutSection';
import { FeaturedProducts } from './components/FeaturedProducts';
import { SolutionsSection } from './components/SolutionsSection';
import { DetailHarmonySection } from './components/DetailHarmonySection';
import { ProjectsShowcase } from './components/ProjectsShowcase';
import { ProcessTimeline } from './components/ProcessTimeline';
import { KnowledgePreview } from './components/KnowledgePreview';

export const HomePage = () => {
  const { onOpenConsultation } = useOutletContext();

  return (
    <div className="animate-fade-in">
      {/* Section 1: Hero Banner */}
      <HeroBanner onOpenConsultation={(product) => onOpenConsultation(product)} />

      {/* Section 2: Tại sao nên đổi màu nội thất ô tô? (#why-recolor) */}
      <WhyRecolorSection />

      {/* Section 3: Giới thiệu thương hiệu (About REVOX) */}
      <AboutSection />

      {/* Section 4: Sản phẩm cho từng bề mặt */}
      <FeaturedProducts onOpenQuote={(product) => onOpenConsultation(product)} />

      {/* Section 5: REVOX cung cấp những gì? (5 Solutions) */}
      <SolutionsSection />

      {/* Section 6: Màu sắc và bề mặt cùng hài hòa (#details) */}
      <DetailHarmonySection />

      {/* Section 7: Dự án & hình ảnh hoàn thiện */}
      <ProjectsShowcase />

      {/* Section 9: Quy trình ứng dụng sản phẩm 4 bước (Desktop only on Home — moved to /gioi-thieu on mobile) */}
      <div className="hidden sm:block">
        <ProcessTimeline />
      </div>

      {/* Section 10: Tin tức và kiến thức (Desktop only on Home — moved to /gioi-thieu on mobile) */}
      <div className="hidden sm:block">
        <KnowledgePreview />
      </div>
    </div>
  );
};
