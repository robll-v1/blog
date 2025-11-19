import Link from 'next/link';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: { label: string; href: string };
}

export function SectionHeader({ title, subtitle, action }: SectionHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">/ Section</p>
        <h2 className="text-2xl font-semibold text-white">{title}</h2>
        {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-widest text-slate-200 hover:border-synth-pink hover:text-synth-pink"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
