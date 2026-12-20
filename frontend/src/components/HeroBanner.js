"use client";

import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useLanguage } from '@/context/LanguageContext';
import { translations } from '@/data/translations';

const GroceryHeroCharacter = dynamic(() => import('@/components/ui/GroceryHeroCharacter'), { ssr: false });

/**
 * HeroBanner Component
 * Editorial grocery hero — calm linen canvas, deep Baksho teal ink,
 * crisp hairline framing, and restrained micro-interactions.
 */
export default function HeroBanner({ content }) {
    const { language } = useLanguage();
    const t = translations[language] || translations.EN;

    const displayTitle = content?.hero_title || "Your One-Stop Shop for Organic Products";
    const displayDesc = content?.hero_desc || "Fresh. Halal. Delivered to Your Door — We care about what goes into your kitchen for your better life and better health.";
    const displayCTA = content?.hero_cta || t.shop_now || "Shop Now";
    const displayBadgeText = content?.hero_badge_text || "The best offline grocery store in Germany";
    const displayRating = content?.hero_rating || "4.8 Ratings";
    const displayTrustText = content?.hero_trust_text || "Trusted by 12k+ Customers";

    const titleParts = displayTitle.split("for ");
    const titleBefore = titleParts[0];
    const highlightWord = titleParts.length > 1 ? titleParts[1] : "";

    return (
        <section className="relative bg-[#FAF8F3] border-b border-[#E6E1D6] overflow-hidden">
            {/* Animated Baksho scene as the hero background */}
            <div className="absolute inset-0 z-0 opacity-30 lg:opacity-100" aria-hidden="true">
                <GroceryHeroCharacter background />
            </div>
            {/* Quiet route caption, now a section detail rather than a card strip */}
            <div className="pointer-events-none absolute bottom-4 right-5 z-[2] hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#003B4A]/70 sm:flex">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2F6F4E]" />
                Market to Doorstep · Baksho Fresh Route
            </div>
            {/* Linen scrim: keeps the copy legible where it meets the scene */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1]"
                style={{
                    background: 'linear-gradient(90deg, #FAF8F3 0%, #FAF8F3 22%, rgba(250,248,243,0.92) 38%, rgba(250,248,243,0) 58%)',
                }}
            />

            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-12 md:py-16 lg:py-20 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">

                    {/* ── Left Column ── */}
                    <div className="lg:col-span-6 min-w-0 flex flex-col justify-center order-2 lg:order-1 animate-fade-in-up">

                        {/* Editorial eyebrow */}
                        <div className="flex items-center gap-3 mb-6">
                            <span className="h-px w-8 bg-[#003B4A]" />
                            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[#003B4A]/80">
                                {displayBadgeText}
                            </span>
                        </div>

                        {/* Headline */}
                        <h1 className="text-[2rem] sm:text-5xl lg:text-[3.6rem] font-extrabold text-[#142024] leading-[1.06] tracking-[-0.03em] mb-5 max-w-2xl break-words">
                            {titleBefore && <span>{titleBefore}</span>}
                            {highlightWord && (
                                <>
                                    <br />
                                    <span>for </span>
                                    <span className="text-[#003B4A] underline decoration-[#C85A32]/50 decoration-2 underline-offset-[10px]">
                                        {highlightWord}
                                    </span>
                                </>
                            )}
                        </h1>

                        {/* Description */}
                        <p className="text-[#525E61] text-[15px] sm:text-[17px] leading-[1.65] mb-8 max-w-[480px]">
                            {displayDesc}
                        </p>

                        {/* CTAs */}
                        <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-10">
                            <Link
                                href="/products"
                                className="group inline-flex items-center gap-2.5 px-5 py-3.5 sm:px-7 bg-[#003B4A] text-[#FAF8F3] rounded-xl font-semibold text-sm tracking-wide hover:bg-[#002B36] transition-colors duration-200"
                            >
                                <span>{displayCTA}</span>
                                <svg className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </Link>
                            <Link
                                href="/categories"
                                className="group inline-flex items-center gap-2 px-5 py-3.5 sm:px-6 rounded-xl border border-[#D4CEC0] text-[#142024] font-semibold text-sm hover:border-[#003B4A] hover:text-[#003B4A] transition-colors duration-200 bg-white/60"
                            >
                                Browse Categories
                            </Link>
                        </div>

                        {/* Quiet hairline-separated proof row */}
                        <div className="pt-6 border-t border-[#E6E1D6] flex flex-wrap items-center gap-4 sm:gap-6">
                            <div className="flex items-center gap-3.5">
                                <div className="flex -space-x-2">
                                    {[
                                        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face",
                                        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face",
                                        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face",
                                    ].map((src, i) => (
                                        <div
                                            key={i}
                                            className="w-8 h-8 rounded-full border-2 border-[#FAF8F3] overflow-hidden relative"
                                        >
                                            <Image src={src} alt="Customer" fill className="object-cover" sizes="32px" />
                                        </div>
                                    ))}
                                </div>
                                <div>
                                    <div className="flex items-center gap-1.5">
                                        <svg className="w-3.5 h-3.5 text-[#C85A32]" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                        <span className="text-sm font-bold text-[#142024]">{displayRating}</span>
                                    </div>
                                    <p className="text-xs text-[#6B7679]">{displayTrustText}</p>
                                </div>
                            </div>

                            <div className="hidden sm:block h-8 w-px bg-[#E6E1D6]" />

                            <div className="flex items-center gap-4 sm:gap-6 text-xs text-[#525E61]">
                                <div>
                                    <p className="font-bold text-[#142024]">100% Organic</p>
                                    <p className="text-[#6B7679]">Certified fresh</p>
                                </div>
                                <div>
                                    <p className="font-bold text-[#142024]">Same-day</p>
                                    <p className="text-[#6B7679]">Local delivery</p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
