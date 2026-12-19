import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Keshab Skill Development Foundation",
  description: "KSDF Training & Operations Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
