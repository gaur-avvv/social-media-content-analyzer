import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Social Media Content Analyzer',
  description: 'AI-powered social media post analysis, engagement prediction, and copy optimization.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="bg-[#0b0f17] text-slate-200 font-sans min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
