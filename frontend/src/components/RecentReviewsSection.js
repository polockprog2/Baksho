"use client";

import Link from 'next/link';

function StarRating({ rating }) {
    return (
        <div className="flex gap-0.5 text-[#C85A32]">
            {[1, 2, 3, 4, 5].map(star => (
                <svg
                    key={star}
                    className={`w-3.5 h-3.5 ${star <= rating ? 'fill-current' : 'text-[#E0DBD0] fill-current'}`}
                    viewBox="0 0 24 24"
                >
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
            ))}
        </div>
    );
}

export default function RecentReviewsSection({ reviews }) {
    if (!reviews || reviews.length === 0) return null;

    return (
        <section className="py-16 md:py-22 bg-[#FAF8F3] border-b border-[#E6E1D6]">
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                    <div className="space-y-2.5">
                        <div className="flex items-center gap-2.5">
                            <span className="h-px w-6 bg-[#003B4A]" />
                            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#003B4A]/80">
                                Verified Notes
                            </span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-extrabold text-[#142024] tracking-[-0.03em]">
                            What Our Customers Say
                        </h2>
                    </div>
                    <p className="text-sm text-[#525E61] max-w-sm">
                        Honest feedback from shoppers ordering fresh groceries every week.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {reviews.map(review => (
                        <article
                            key={review.id}
                            className="bg-white rounded-xl p-6 border border-[#E6E1D6] hover:border-[#003B4A]/40 transition-colors duration-200 flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-4">
                                    <StarRating rating={review.rating} />
                                    <span className="text-[11px] text-[#7D878A]">
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                {review.product && (
                                    <Link
                                        href={`/products/${review.product.id}`}
                                        className="text-xs font-semibold text-[#003B4A] hover:underline mb-2.5 inline-block line-clamp-1"
                                    >
                                        {review.product.name}
                                    </Link>
                                )}
                                <p className="text-[#374347] text-sm leading-relaxed mb-6 line-clamp-4">
                                    &ldquo;{review.comment}&rdquo;
                                </p>
                            </div>
                            <div className="flex items-center gap-3 pt-4 border-t border-[#EFECE4]">
                                <div className="w-7 h-7 rounded-full bg-[#003B4A] text-[#FAF8F3] flex items-center justify-center font-semibold text-xs flex-shrink-0">
                                    {review.user?.name ? review.user.name.charAt(0).toUpperCase() : 'A'}
                                </div>
                                <p className="text-xs font-bold text-[#142024] line-clamp-1">
                                    {review.user?.name || 'Anonymous'}
                                </p>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
