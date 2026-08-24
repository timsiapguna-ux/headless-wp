import Image from "next/image";
import type { ReviewSummary } from "@/lib/wordpress";
import RatingBadge from "@/components/RatingBadge";

export default function ReviewCard({ review }: { review: ReviewSummary }) {
  return (
    <article className="border border-black/10 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
      {review.featuredImage?.node.sourceUrl && (
        <div className="relative aspect-video bg-black/5">
          <Image
            src={review.featuredImage.node.sourceUrl}
            alt={review.featuredImage.node.altText || review.title}
            fill
            className="object-cover"
          />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="font-display text-lg leading-snug">
            {review.title}
          </h2>
          {typeof review.reviewFields?.rating === "number" && (
            <RatingBadge rating={review.reviewFields.rating} />
          )}
        </div>
        <div
          className="text-sm text-black/60 line-clamp-2"
          dangerouslySetInnerHTML={{ __html: review.excerpt }}
        />
      </div>
    </article>
  );
}
