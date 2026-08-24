import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  // Ambil schema langsung dari endpoint WPGraphQL yang live.
  // Ini yang membuat repo "tahu" kalau ada perubahan schema akibat
  // update WordPress core / plugin (misal ACF nambah field baru).
  schema: process.env.WORDPRESS_API_URL || "https://cms.example.com/graphql",
  documents: ["src/**/*.graphql.ts", "src/**/*.gql"],
  generates: {
    "src/lib/generated/graphql.ts": {
      plugins: [
        "typescript",
        "typescript-operations",
        "typescript-graphql-request",
      ],
      config: {
        rawRequest: false,
        skipTypename: true,
      },
    },
  },
  ignoreNoDocuments: true,
};

export default config;
