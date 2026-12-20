"use client";

import Link from 'next/link';
import dynamic from 'next/dynamic';
import useEmblaCarousel from 'embla-carousel-react';
import HeroBanner from '@/components/HeroBanner';
import DealsCarousel from '@/components/DealsCarousel';
import ProductCard from '@/components/ProductCard';
import CategoryCard from '@/components/CategoryCard';
import BannerSection from '@/components/BannerSection';
import CategoryProductSection from '@/components/CategoryProductSection';
import RecentReviewsSection from '@/components/RecentReviewsSection';
import { useLanguage } from '@/context/LanguageContext';
import { translations } from '@/data/translations';

// Lazy load non-critical sections
const TrustSection = dynamic(() => import('@/components/TrustSection'), { ssr: true });
const FloatingSupport = dynamic(() => import('@/components/FloatingSupport'), { ssr: false });

export default function HomeContent({ initialData }) {
  const { language } = useLanguage();
  const t = translations[language] || translations.EN;

  // Embla carousel instances for inline product rows
  const [featuredEmblaRef] = useEmblaCarousel({ align: 'start', dragFree: true, containScroll: 'trimSnaps' });
  const [newArrivalsEmblaRef] = useEmblaCarousel({ align: 'start', dragFree: true, containScroll: 'trimSnaps' });

  const {
    featuredProducts,
    newArrivals,
    weeklyDeals,
    valueDeals,
    categories,
    homepageSettings
  } = initialData;

  return (
    <div className="bg-[#FAF8F3] text-[#142024] relative">
      {/* 1. HERO BANNER */}
      <HeroBanner content={homepageSettings} />

      {/* 2. WEEKLY DEALS */}
      {weeklyDeals.length > 0 && (
        <section className="py-16 md:py-22 bg-white border-b border-[#E6E1D6]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-3 space-y-5 lg:sticky lg:top-28">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#C85A32]" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C85A32]">
                    {t.live_now || "This Week Only"}
                  </span>
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-[#142024] tracking-[-0.03em] leading-[1.08]">
                  {t.weekly_deals_title || "Weekly Deals"}
                </h2>
                <p className="text-[15px] text-[#525E61] leading-relaxed">
                  {t.weekly_deals_subtitle || "Exclusive flash sales on high-demand items. Refreshing every Monday morning."}
                </p>
                <div className="pt-2">
                  <Link
                    href="/deals/weekly"
                    className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#003B4A] border-b border-[#003B4A]/30 pb-1 hover:border-[#003B4A] transition-colors"
                  >
                    {t.view_all || "View All Deals"}
                    <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-9 min-w-0">
                <DealsCarousel products={weeklyDeals} badgeType="weekly-deal" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. VALUE DEALS */}
      {valueDeals.length > 0 && (
        <section className="py-16 md:py-22 bg-[#F4F0E6] border-b border-[#E6E1D6]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-3 space-y-5 lg:sticky lg:top-28">
                <div className="flex items-center gap-2.5">
                  <span className="h-px w-6 bg-[#2F6F4E]" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2F6F4E]">
                    Everyday Savings
                  </span>
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-[#142024] tracking-[-0.03em] leading-[1.08]">
                  {t.value_deals_title || "Value Deals"}
                </h2>
                <p className="text-[15px] text-[#525E61] leading-relaxed">
                  {t.value_deals_subtitle || "Wallet-friendly prices on everyday staples. Smart savings for smart shoppers."}
                </p>
                <div className="pt-2">
                  <Link
                    href="/deals/value"
                    className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#003B4A] border-b border-[#003B4A]/30 pb-1 hover:border-[#003B4A] transition-colors"
                  >
                    {t.shop_deals || "Shop All Deals"}
                    <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-9 min-w-0">
                <DealsCarousel products={valueDeals} badgeType="value-deal" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. PROMOTIONAL BANNERS */}
      <div className="bg-white border-b border-[#E6E1D6]">
        <BannerSection />
      </div>

      {/* 5. CATEGORIES */}
      <section className="py-16 md:py-22 bg-[#FAF8F3] border-b border-[#E6E1D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span className="h-px w-6 bg-[#003B4A]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#003B4A]/80">
                  Shop by Aisle
                </span>
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#142024] tracking-[-0.03em]">
                Explore Our Categories
              </h2>
            </div>
            <Link
              href="/categories"
              className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#003B4A] border-b border-[#003B4A]/30 pb-1 w-fit hover:border-[#003B4A] transition-colors"
            >
              View All Categories
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {categories.slice(0, 18).map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. CATEGORY PRODUCT SECTIONS */}
      <div className="bg-white">
        {categories
          .filter(cat => ['vegetables', 'fruits', 'meat-fish', 'bakery', 'dairy'].includes(cat.slug))
          .map((category, index) => (
            <CategoryProductSection
              key={category.id}
              category={category}
              title={index === 0 ? `Fresh ${category.name}` : category.name}
            />
          ))}
      </div>

      {/* 7. FEATURED PRODUCTS */}
      {featuredProducts.length > 0 && (
        <section className="py-16 md:py-22 bg-[#FAF8F3] border-y border-[#E6E1D6]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-4 space-y-5">
                <div className="flex items-center gap-2.5">
                  <span className="h-px w-6 bg-[#003B4A]" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#003B4A]/80">
                    House Selection
                  </span>
                </div>
                <h2 className="text-3xl md:text-5xl font-extrabold text-[#142024] tracking-[-0.03em] leading-[1.06]">
                  {t.featured_products || "Featured Products"}
                </h2>
                <p className="text-[15px] text-[#525E61] leading-relaxed max-w-sm">
                  {t.top_rated_items || 'Handpicked premium items from our finest suppliers.'}
                </p>
                <div className="pt-2">
                  <Link
                    href="/products"
                    className="group inline-flex items-center gap-2.5 px-6 py-3 bg-[#003B4A] text-[#FAF8F3] font-semibold text-sm rounded-xl hover:bg-[#002B36] transition-colors"
                  >
                    <span>{t.view_all || 'Explore All'}</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-8 min-w-0">
                <div ref={featuredEmblaRef} className="overflow-hidden cursor-grab active:cursor-grabbing">
                  <div className="flex gap-5 pb-3 pt-1">
                    {featuredProducts.slice(0, 8).map((product) => (
                      <div key={product.id} className="flex-none w-[64vw] max-w-[224px] sm:w-[224px]">
                        <ProductCard product={product} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. NEW ARRIVALS */}
      {newArrivals.length > 0 && (
        <section className="py-16 md:py-22 bg-white border-b border-[#E6E1D6]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-px w-6 bg-[#2F6F4E]" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2F6F4E]">
                    Just Landed
                  </span>
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-[#142024] tracking-[-0.03em]">
                  {t.new_arrivals || 'New Arrivals'}
                </h2>
              </div>
              <Link
                href="/products?sort=newest"
                className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#003B4A] border-b border-[#003B4A]/30 pb-1 w-fit hover:border-[#003B4A] transition-colors"
              >
                {t.view_all || 'View All'}
                <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </Link>
            </div>
            <div ref={newArrivalsEmblaRef} className="overflow-hidden cursor-grab active:cursor-grabbing">
              <div className="flex gap-5 pb-3 pt-1">
                {newArrivals.slice(0, 8).map((product) => (
                  <div key={product.id} className="flex-none w-[64vw] max-w-[224px] sm:w-[224px]">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 9. RECENT REVIEWS */}
      <RecentReviewsSection reviews={initialData.recentReviews} />

      {/* 10. TRUST SECTION - Lazy Loaded */}
      <TrustSection />

      {/* 11. CLOSING CTA SECTION */}
      <section className="py-16 md:py-22 bg-[#FAF8F3]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="bg-[#003B4A] text-[#FAF8F3] rounded-2xl border border-[#002B36] px-5 py-10 sm:px-8 sm:py-14 md:px-16 md:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF8F3]/65">
                Baksho Market
              </p>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08]">
                {t.ready_to_shop || 'Ready to fill your kitchen?'}
              </h2>
              <p className="text-sm sm:text-base text-[#FAF8F3]/75 leading-relaxed">
                Fresh organic produce, halal staples, and pantry favorites delivered right to your door.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link
                href="/products"
                className="px-7 py-3.5 bg-[#FAF8F3] text-[#003B4A] rounded-xl font-semibold text-sm hover:bg-white transition-colors"
              >
                {t.browse_products || 'Shop Now'}
              </Link>
              <Link
                href="/register"
                className="px-7 py-3.5 border border-[#FAF8F3]/35 text-[#FAF8F3] rounded-xl font-semibold text-sm hover:border-[#FAF8F3] hover:bg-white/5 transition-colors"
              >
                {t.sign_up || 'Create Account'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 12. FLOATING SUPPORT - Lazy Loaded (Client only) */}
      <FloatingSupport />
    </div>
  );
}
