import { GraphQLClient, gql } from "graphql-request";

const endpoint = process.env.WORDPRESS_API_URL;

if (!endpoint) {
  throw new Error(
    "WORDPRESS_API_URL belum diset. Isi dulu di file .env.local, contoh: https://cms.namadomainmu.com/graphql"
  );
}

export const wpClient = new GraphQLClient(endpoint);

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
// Catatan: kalau kamu sudah menjalankan `npm run codegen`, sebaiknya pindah
// pakai tipe hasil generate di src/lib/generated/graphql.ts yang selalu
// sinkron dengan schema WordPress terbaru. Tipe manual di bawah ini cuma
// fallback ringan supaya proyek langsung bisa jalan sebelum codegen dipakai.

export type ReviewSummary = {
  id: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  featuredImage?: {
    node: { sourceUrl: string; altText: string };
  };
  reviewFields?: {
    rating: number;
    productName: string;
  };
};

export type ReviewDetail = ReviewSummary & {
  content: string;
};

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

const REVIEW_FIELDS = gql`
  fragment ReviewSummaryFields on Post {
    id
    slug
    title
    date
    excerpt
    featuredImage {
      node {
        sourceUrl
        altText
      }
    }
    reviewFields {
      rating
      productName
    }
  }
`;

const GET_REVIEWS = gql`
  ${REVIEW_FIELDS}
  query GetReviews($first: Int = 12, $after: String) {
    posts(
      first: $first
      after: $after
      where: { categoryName: "review", status: PUBLISH }
    ) {
      nodes {
        ...ReviewSummaryFields
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

const GET_REVIEW_BY_SLUG = gql`
  ${REVIEW_FIELDS}
  query GetReviewBySlug($slug: ID!) {
    post(id: $slug, idType: SLUG) {
      ...ReviewSummaryFields
      content
    }
  }
`;

const GET_ALL_REVIEW_SLUGS = gql`
  query GetAllReviewSlugs {
    posts(
      first: 1000
      where: { categoryName: "review", status: PUBLISH }
    ) {
      nodes {
        slug
      }
    }
  }
`;

// ---------------------------------------------------------------------------
// Fetchers
// ---------------------------------------------------------------------------

export async function getReviews(first = 12, after?: string) {
  const data = await wpClient.request<{
    posts: {
      nodes: ReviewSummary[];
      pageInfo: { hasNextPage: boolean; endCursor: string | null };
    };
  }>(GET_REVIEWS, { first, after });

  return data.posts;
}

export async function getReviewBySlug(slug: string) {
  const data = await wpClient.request<{ post: ReviewDetail | null }>(
    GET_REVIEW_BY_SLUG,
    { slug }
  );

  return data.post;
}

export async function getAllReviewSlugs() {
  const data = await wpClient.request<{ posts: { nodes: { slug: string }[] } }>(
    GET_ALL_REVIEW_SLUGS
  );

  return data.posts.nodes.map((n) => n.slug);
}
