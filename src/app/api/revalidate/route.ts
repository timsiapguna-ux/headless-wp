import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

// Endpoint ini dipanggil WordPress (lewat plugin webhook, misalnya
// "WP Webhooks" atau hook custom di functions.php) setiap kali post
// di-publish/update, supaya halaman terkait langsung fresh tanpa
// menunggu interval ISR.
//
// Contoh panggilan dari WordPress:
// POST https://situsmu.vercel.app/api/revalidate?secret=REVALIDATE_SECRET
// body JSON: { "slug": "review-produk-x" }

export async function POST(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret");

  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ message: "Token tidak valid" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const slug: string | undefined = body.slug;

  revalidatePath("/");
  revalidatePath("/reviews");
  if (slug) {
    revalidatePath(`/reviews/${slug}`);
  }

  return NextResponse.json({ revalidated: true, slug: slug ?? null });
}
