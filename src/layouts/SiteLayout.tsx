import type { ReactNode } from 'react';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';

interface SiteLayoutProps {
  children: ReactNode;
}

export default function SiteLayout({ children }: SiteLayoutProps) {
  return (
    <div className="min-h-screen bg-midnight text-white">
      <NavBar />
      <main className="mx-auto w-full max-w-6xl px-6 py-10">{children}</main>
      <Footer />
    </div>
  );
}
