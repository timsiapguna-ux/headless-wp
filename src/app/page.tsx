import Link from "next/link";
import { getReviews } from "@/lib/wordpress";
import ReviewCard from "@/components/ReviewCard";

// ISR: halaman di-generate ulang paling lambat tiap 60 detik,
// atau lebih cepat lewat /api/revalidate saat WordPress publish konten baru.
export const revalidate = 60;

export default async function HomePage() {
  const { nodes: reviews } = await getReviews(9);

  return (
    <div className="px-6 py-10 max-w-5xl mx-auto">
      <h1 className="font-display text-3xl mb-8">Review Terbaru</h1>

      {reviews.length === 0 ? (
        <p className="text-black/60">
          Belum ada review. Publish post dengan kategori{" "}
          <code>review</code> di WordPress dulu ya.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <Link key={review.id} href={`/reviews/${review.slug}`}>
              <ReviewCard review={review} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
