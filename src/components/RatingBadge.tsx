export default function RatingBadge({ rating }: { rating: number }) {
  return (
    <span className="shrink-0 inline-flex items-center justify-center rounded-full bg-accent text-white text-xs font-semibold w-9 h-9">
      {rating.toFixed(1)}
    </span>
  );
}
