import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Nama Situs Review",
    template: "%s | Nama Situs Review",
  },
  description: "Review produk jujur dan mendalam.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="font-body min-h-screen flex flex-col">
        <header className="border-b border-black/10 px-6 py-4">
          <a href="/" className="font-display text-xl">
            Nama Situs Review
          </a>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-black/10 px-6 py-6 text-sm text-black/60">
          © {new Date().getFullYear()} Nama Situs Review.
        </footer>
      </body>
    </html>
  );
}
