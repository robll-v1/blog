import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { getJournalEntry } from '@/lib/contentLoader';
import { MDXRenderer } from '@/components/MDXRenderer';
import { TagList } from '@/components/TagList';
import { formatDate } from '@/lib/utils';

type EntryResult = NonNullable<Awaited<ReturnType<typeof getJournalEntry>>>;

type Props = EntryResult;

export default function JournalEntryPage({ entry, mdx }: Props) {
  return (
    <article className="space-y-8">
      <header className="rounded-3xl border border-white/10 bg-black/30 p-6">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-500">Journal</p>
        <h1 className="text-3xl font-semibold text-white">{entry.title}</h1>
        <p className="text-sm text-slate-400">{formatDate(entry.published)}</p>
        <TagList tags={entry.tags} />
      </header>
      <MDXRenderer source={mdx.source} />
      <Link href="/journal" className="inline-block text-xs uppercase tracking-[0.4em] text-synth-blue">
        ← 返回日志
      </Link>
    </article>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params }) => {
  if (!params?.slug || Array.isArray(params.slug)) {
    return { notFound: true };
  }
  const result = await getJournalEntry(params.slug);
  if (!result) return { notFound: true };
  return { props: result };
};
