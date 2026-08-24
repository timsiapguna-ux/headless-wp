import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import { getAllReviewSlugs, getReviewBySlug } from "@/lib/wordpress";
import RatingBadge from "@/components/RatingBadge";

export const revalidate = 60;

// Pre-render semua slug review yang ada saat build, tetap fallback ke ISR
// untuk review baru yang dipublish setelah deploy.
export async function generateStaticParams() {
  const slugs = await getAllReviewSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const review = await getReviewBySlug(params.slug);
  if (!review) return {};

  return {
    title: review.title,
    description: review.excerpt.replace(/<[^>]+>/g, "").slice(0, 160),
    openGraph: {
      title: review.title,
      images: review.featuredImage?.node.sourceUrl
        ? [review.featuredImage.node.sourceUrl]
        : [],
    },
  };
}

export default async function ReviewDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const review = await getReviewBySlug(params.slug);
  if (!review) notFound();

  return (
    <article className="px-6 py-10 max-w-3xl mx-auto">
      <div className="flex items-start justify-between gap-4 mb-4">
        <h1 className="font-display text-3xl">{review.title}</h1>
        {typeof review.reviewFields?.rating === "number" && (
          <RatingBadge rating={review.reviewFields.rating} />
        )}
      </div>

      {review.featuredImage?.node.sourceUrl && (
        <div className="relative aspect-video mb-6 bg-black/5 rounded-lg overflow-hidden">
          <Image
            src={review.featuredImage.node.sourceUrl}
            alt={review.featuredImage.node.altText || review.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      <div
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: review.content }}
      />
    </article>
  );
}
