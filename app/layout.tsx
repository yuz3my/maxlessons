import './globals.css';
import type { Metadata } from 'next';
import Nav from '@/components/Nav';

export const metadata: Metadata = {
  title: 'Max Commissions Lessons',
  description: "Max's lessons on 3D modeling clothes for Roblox. Buy the gamepass on Roblox, get your code and unlock everything.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bowlby+One&family=Permanent+Marker&family=Space+Grotesk:wght@400;500;700&display=swap"
        />
      </head>
      <body>
        <div className="rain" aria-hidden />
        <div className="grain" aria-hidden />
        <Nav />
        <main>{children}</main>
        <footer className="foot">
          <span className="marker">made with love for Max ✦</span>
          <span>talent doesn&apos;t only live in LA.</span>
        </footer>
      </body>
    </html>
  );
}
