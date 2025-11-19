import Link from 'next/link';
import { useRouter } from 'next/router';
import { navLinks } from '@/data/site';
import { classNames } from '@/lib/utils';

export default function NavBar() {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl border-b border-white/5 bg-midnight/80">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-sm">
        <Link href="/" className="font-semibold tracking-wider text-synth-blue uppercase">
          Aurora Archives
        </Link>
        <div className="hidden gap-3 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={classNames(
                'rounded-full px-3 py-1 text-xs uppercase tracking-wide transition',
                router.pathname.startsWith(item.href)
                  ? 'bg-synth-pink/20 text-synth-pink shadow-neon'
                  : 'text-slate-200 hover:text-white hover:bg-white/5'
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <Link
          href="/contact"
          className="hidden md:inline-flex rounded-full border border-white/20 px-3 py-1 text-xs uppercase tracking-widest text-white hover:border-synth-pink hover:text-synth-pink"
        >
          Hire Me
        </Link>
      </nav>
    </header>
  );
}
