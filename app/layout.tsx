import './globals.css';
import type { Metadata } from 'next';
import { Cairo } from 'next/font/google';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'لمساحة — مقدرة النظرية',
  description:
    'مدرسة متنقلة: المس النظرية بيدك. أربعة معامل تفاعلية: صور، حاسوب، رياضيات، شبكات.',
};

export const viewport: { themeColor: string; width: string; initialScale: number } = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0e7490',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className={cairo.className}>{children}</body>
    </html>
  );
}
