import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Waterline Diagnostic",
  description: "Debug your team. Snorkel before you scuba.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  );
}
