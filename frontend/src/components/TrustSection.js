"use client";

import { useLanguage } from '@/context/LanguageContext';
import { translations } from '@/data/translations';

/**
 * TrustSection Component
 * Clean hairline-divided editorial ledger strip for store credibility metrics.
 */
export default function TrustSection() {
    const { language } = useLanguage();
    const t = translations[language] || translations.EN;

    const stats = [
        {
            number: '130k+',
            label: t.happy_customers || 'Happy Customers',
            detail: 'Orders delivered'
        },
        {
            number: '1,800+',
            label: t.positive_reviews || 'Positive Reviews',
            detail: '4.8 average score'
        },
        {
            number: '1,500+',
            label: t.products_stock || 'Products in Stock',
            detail: 'Restocked daily'
        },
        {
            number: 'FREE',
            label: t.free_delivery_over || 'Free Delivery',
            detail: 'On orders over $50'
        }
    ];

    return (
        <section className="bg-white border-b border-[#E6E1D6]">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16">
                <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#E6E1D6] rounded-xl overflow-hidden bg-[#FAF8F3]">
                    {stats.map((stat, index) => (
                        <div
                            key={index}
                            className={`px-3 py-6 sm:px-6 sm:py-8 md:px-8 md:py-10 text-center lg:text-left ${index % 2 === 1 ? 'border-l border-[#E6E1D6]' : ''
                                } ${index >= 2 ? 'border-t lg:border-t-0 border-[#E6E1D6]' : ''} ${index === 2 ? 'lg:border-l border-[#E6E1D6]' : ''
                                }`}
                        >
                            <div className="text-3xl md:text-4xl font-extrabold text-[#003B4A] tracking-[-0.03em] mb-1.5">
                                {stat.number}
                            </div>
                            <div className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#142024] mb-1">
                                {stat.label}
                            </div>
                            <div className="text-xs text-[#6B7679]">
                                {stat.detail}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
