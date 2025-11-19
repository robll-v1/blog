import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { getJournalEntries, type JournalEntryMeta } from '@/lib/contentLoader';
import { SectionHeader } from '@/components/SectionHeader';
import { TagList } from '@/components/TagList';
import { formatDate } from '@/lib/utils';

type Props = {
  entries: Awaited<ReturnType<typeof getJournalEntries>>;
};

export default function JournalPage({ entries }: Props) {
  return (
    <div className="space-y-8">
      <SectionHeader title="创作日志" subtitle="灵感记录与进度备忘" />
      <div className="space-y-4">
        {entries.map((entry) => (
          <JournalCard key={entry.slug} entry={entry} />
        ))}
      </div>
    </div>
  );
}

function JournalCard({ entry }: { entry: JournalEntryMeta }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-black/30 p-5">
      <div className="flex flex-wrap items-center justify-between">
        <Link href={`/journal/${entry.slug}`} className="text-lg font-semibold text-white hover:text-synth-pink">
          {entry.title}
        </Link>
        <span className="text-xs uppercase tracking-widest text-slate-400">{formatDate(entry.published)}</span>
      </div>
      <p className="text-sm text-slate-300">{entry.summary}</p>
      <TagList tags={entry.tags} />
    </article>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const entries = await getJournalEntries();
  return { props: { entries } };
};
