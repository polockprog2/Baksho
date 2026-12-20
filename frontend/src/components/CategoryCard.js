"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

/**
 * CategoryCard Component - Image Background Style
 * Images fill the entire card background with overlay text
 */
export default function CategoryCard({ category }) {
    const isNew = category.badge === 'NEW';
    const [imgSrc, setImgSrc] = useState(category.image || null);

    return (
        <Link href={`/products?category=${category.slug}`}>
            <div className="relative aspect-[4/5] h-full cursor-pointer rounded-xl overflow-hidden group border border-[#E6E1D6] hover:border-[#2F6F4E]/50 transition-all duration-500 hover:shadow-[0_16px_38px_-26px_rgba(0,59,74,0.5)]">
                {/* Background Image */}
                {imgSrc ? (
                    <Image
                        src={imgSrc}
                        alt={category.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={() => setImgSrc(null)}
                    />
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#F4F0E6] to-[#D8D1C2] flex items-center justify-center text-8xl text-[#003B4A]/30 group-hover:scale-105 transition-transform duration-700">
                        {category.icon}
                    </div>
                )}


                {/* Dark Overlay - Premium Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#003B4A]/90 via-black/40 to-black/10 group-hover:from-[#003B4A]/95 transition-all duration-500"></div>

                {/* Content - Bottom Aligned */}
                <div className="absolute inset-0 flex flex-col items-center justify-end p-4 sm:p-6">
                    <div className="w-full relative transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 ease-out flex flex-col items-center">
                        <h3 className="text-base sm:text-xl font-black text-white text-center uppercase tracking-tight line-clamp-2 drop-shadow-md mb-2 break-words">
                            {category.name}
                        </h3>
                        <div className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-500 delay-100">
                            <span className="text-xs font-bold text-[#F6D58E] uppercase tracking-widest flex items-center gap-1 group/btn">
                                Explore
                                <svg className="w-4 h-4 transform group-hover/btn:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                </svg>
                            </span>
                        </div>
                    </div>
                </div>

                {/* NEW Badge */}
                {isNew && (
                    <div className="absolute top-3 right-3 bg-[#C85A32] text-white px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-[0.14em] shadow-sm">
                        NEW
                    </div>
                )}

                {/* Shine effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-500 transform -skew-x-12 group-hover:translate-x-full"></div>
            </div>
        </Link>
    );
}
