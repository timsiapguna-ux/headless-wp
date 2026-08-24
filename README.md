# Headless WordPress — Review Site

Frontend Next.js (App Router) yang narik data dari WordPress lewat WPGraphQL,
siap di-deploy ke Vercel. WordPress-nya tetap hosting terpisah (bukan di
Vercel) — repo ini cuma bagian frontend/presentation layer.

## Arsitektur

```
WordPress (hosting terpisah)  --WPGraphQL-->  Next.js (repo ini) --> Vercel
     ^                                              |
     |-------------- webhook revalidate <-----------|
```

## 1. Setup WordPress (backend/CMS)

1. Install WordPress seperti biasa di hosting pilihanmu (bisa managed hosting
   yang auto-update core, atau VPS sendiri).
2. Install plugin wajib:
   - **WPGraphQL** — expose data WordPress sebagai GraphQL API.
   - **Advanced Custom Fields (ACF)** + **WPGraphQL for ACF** — untuk field
     custom seperti rating.
3. Bikin kategori post bernama `review` (dipakai query di repo ini untuk
   filter mana yang muncul sebagai review).
4. Bikin ACF Field Group namanya `reviewFields`, di-assign ke Post Type
   `Post`, dengan minimal 2 field:
   - `rating` (Number, 0–5)
   - `productName` (Text)
5. Aktifkan field group itu supaya "Show in GraphQL" = true, dengan GraphQL
   field name: `reviewFields`.
6. Endpoint GraphQL kamu jadinya di `https://domain-wp-kamu.com/graphql`.

### Webhook auto-revalidate (opsional tapi disarankan)

Supaya halaman di Vercel langsung update begitu kamu publish/edit post (tanpa
nunggu ISR 60 detik), tambahkan snippet ini di `functions.php` tema WordPress
(atau plugin "Code Snippets"):

```php
add_action('transition_post_status', function ($new_status, $old_status, $post) {
    if ($new_status !== 'publish') return;

    wp_remote_post('https://situsmu.vercel.app/api/revalidate?secret=REVALIDATE_SECRET', [
        'body'    => json_encode(['slug' => $post->post_name]),
        'headers' => ['Content-Type' => 'application/json'],
    ]);
}, 10, 3);
```

Ganti `REVALIDATE_SECRET` dengan nilai yang sama dengan env var
`REVALIDATE_SECRET` di Vercel.

## 2. Setup frontend (repo ini)

```bash
npm install
cp .env.example .env.local
# isi WORDPRESS_API_URL dan REVALIDATE_SECRET di .env.local
npm run dev
```

Buka http://localhost:3000.

### Generate types dari schema WordPress

```bash
npm run codegen
```

Jalankan ini setiap kali kamu nambah field ACF baru di WordPress, supaya
`src/lib/generated/graphql.ts` sinkron. Workflow GitHub Actions
`wp-schema-sync.yml` juga melakukan ini otomatis tiap minggu dan bikin PR
kalau ada perubahan — jadi kalau plugin/WP di-update dan ada field baru,
kamu akan dapat notifikasi lewat PR, bukan error diam-diam di production.

## 3. Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Import ke Vercel → pilih repo ini.
3. Set environment variables di Vercel project settings:
   - `WORDPRESS_API_URL`
   - `NEXT_PUBLIC_WORDPRESS_HOSTNAME`
   - `REVALIDATE_SECRET`
4. Deploy.

Juga tambahkan secret `WORDPRESS_API_URL` di **GitHub repo Settings → Secrets
→ Actions** supaya workflow CI dan schema-sync bisa jalan.

## Cara kerja "tetap up to date"

| Yang perlu di-update      | Siapa yang tanggung jawab         | Mekanisme di repo ini |
|---------------------------|------------------------------------|------------------------|
| WordPress core & plugin   | Hosting WP (aktifkan auto-update) | Di luar repo ini |
| npm dependencies (Next.js dll) | Dependabot | `.github/dependabot.yml` — PR mingguan |
| GraphQL schema/types frontend | Otomatis | `.github/workflows/wp-schema-sync.yml` — PR mingguan kalau schema WP berubah |
| Konten (post baru/update) | Otomatis lewat webhook | `/api/revalidate` |

## Struktur folder

```
src/
  app/
    page.tsx              # homepage, list review terbaru
    reviews/page.tsx       # semua review
    reviews/[slug]/page.tsx # detail review
    api/revalidate/route.ts # webhook endpoint dari WordPress
  lib/
    wordpress.ts           # GraphQL client + query
    generated/              # hasil `npm run codegen`
  components/
    ReviewCard.tsx
    RatingBadge.tsx
```

## Yang masih perlu kamu sesuaikan

- Nama situs, copy, dan styling di `src/app/layout.tsx` masih placeholder.
- Field ACF (`rating`, `productName`) sesuaikan dengan kebutuhan review-mu
  (bisa tambah pros/cons, harga, link affiliate, dst) — jangan lupa update
  query di `src/lib/wordpress.ts` juga.
- Desain visual belum dibuat serius (masih layout minimal) — kabari kalau mau
  saya bantu desain identitas visualnya sesuai niche review kamu (gadget,
  buku, kuliner, dll).
