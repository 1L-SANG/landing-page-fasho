import { JsonLd } from '@/components/common/JsonLd';
import { LuminousOrbBackground } from '@/components/posts/luminous-orb-background';
import { AuroraEdges } from '@/components/posts/aurora-edges';
import { HeroSection } from '@/components/posts/hero-section';
import { FilmSection } from '@/components/posts/film-section';
import { PartnersSection } from '@/components/posts/partners-section';
import { StoriesSection } from '@/components/posts/stories-section';
import { CutsSection } from '@/components/posts/cuts-section';
import { ThumbnailsSection } from '@/components/posts/thumbnails-section';
import { TestimonialsSection } from '@/components/posts/testimonials-section';
import { PricingSection } from '@/components/posts/pricing-section';
import { ContactSection } from '@/components/posts/contact-section';
import { FAQ_ITEMS, FAQSection } from '@/components/posts/faq-section';

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question.replaceAll('\u00a0', ' '),
    acceptedAnswer: {
      '@type': 'Answer',
      text: (Array.isArray(answer) ? answer.join(' ') : answer).replaceAll('\u00a0', ' '),
    },
  })),
};

const HomePage = () => {
  return (
    <div data-landing-page className="relative min-h-screen overflow-x-clip">
      <LuminousOrbBackground />
      <AuroraEdges />

      {/* 후기부터 푸터까지의 밝은 섹션은 배경 B rgba(245,245,247,0.6) / A rgba(255,255,255,0.5)를 번갈아 쓴다. 상단선은 모두 line-soft. */}
      <HeroSection />
      <FilmSection />
      <PartnersSection />
      <StoriesSection />
      <CutsSection />
      <ThumbnailsSection />
      <TestimonialsSection />
      <PricingSection />
      {/* FAQ가 남은 의문을 푼 직후 최종 CTA(Contact)로 페이지를 끝낸다. */}
      <FAQSection />
      <ContactSection />
      <JsonLd data={faqJsonLd} />
    </div>
  );
};

export default HomePage;
