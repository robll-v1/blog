import Link from 'next/link';
import { contactInfo, navLinks } from '@/data/site';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-3">
        <div>
          <h3 className="text-sm uppercase tracking-widest text-synth-blue">联系我</h3>
          <p className="mt-3 text-sm text-slate-300">{contactInfo.email}</p>
          <p className="text-sm text-slate-400">{contactInfo.matrix}</p>
        </div>
        <div>
          <h3 className="text-sm uppercase tracking-widest text-synth-blue">地图</h3>
          <div className="mt-3 flex flex-wrap gap-3 text-xs uppercase text-slate-300">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-white">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm uppercase tracking-widest text-synth-blue">社交节点</h3>
          <div className="mt-3 flex flex-col text-sm text-slate-300">
            {contactInfo.socials.map((social) => (
              <Link key={social.label} href={social.href} target="_blank" className="hover:text-white">
                {social.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <p className="pb-8 text-center text-xs text-slate-500">© {new Date().getFullYear()} Aurora Archives</p>
    </footer>
  );
}
