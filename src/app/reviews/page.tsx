import Link from "next/link";
import type { Metadata } from "next";
import { getReviews } from "@/lib/wordpress";
import ReviewCard from "@/components/ReviewCard";

export const metadata: Metadata = {
  title: "Semua Review",
};

export const revalidate = 60;

export default async function ReviewsPage() {
  const { nodes: reviews } = await getReviews(24);

  return (
    <div className="px-6 py-10 max-w-5xl mx-auto">
      <h1 className="font-display text-3xl mb-8">Semua Review</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <Link key={review.id} href={`/reviews/${review.slug}`}>
            <ReviewCard review={review} />
          </Link>
        ))}
      </div>
    </div>
  );
}
