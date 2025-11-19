import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { getNovelChapter } from '@/lib/contentLoader';
import { MDXRenderer } from '@/components/MDXRenderer';
import { TagList } from '@/components/TagList';

type ChapterResult = NonNullable<Awaited<ReturnType<typeof getNovelChapter>>>;

type Props = ChapterResult;

export default function NovelChapterPage({ series, chapter, mdx }: Props) {
  const chapterIndex = series.chapters.findIndex((ch) => ch.slug === chapter.slug) + 1;
  return (
    <article className="space-y-8">
      <header className="rounded-3xl border border-white/10 bg-black/40 p-6">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-400">{series.city}</p>
        <h1 className="text-3xl font-semibold text-white">{chapter.title}</h1>
        <p className="text-sm text-slate-300">{series.tagline}</p>
        <TagList tags={series.tags} />
        <div className="mt-4 flex flex-wrap gap-3 text-xs uppercase tracking-widest text-slate-400">
          <span>章节 {chapterIndex}/{series.chapters.length}</span>
          <span>{mdx.readingTime} 分钟读完</span>
        </div>
      </header>

      <MDXRenderer source={mdx.source} />

      <section className="rounded-3xl border border-white/10 bg-black/30 p-6">
        <h2 className="text-xl font-semibold text-white">章节导航</h2>
        <ol className="mt-3 space-y-2 text-sm text-slate-300">
          {series.chapters.map((item, idx) => (
            <li key={item.slug} className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500">#{idx + 1}</span>{' '}
                <Link href={`/novels/${item.slug}`} className={item.slug === chapter.slug ? 'text-synth-pink' : 'hover:text-white'}>
                  {item.title}
                </Link>
              </div>
              {item.slug === chapter.slug && <span className="text-xs text-synth-blue">当前</span>}
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params }) => {
  if (!params?.slug || Array.isArray(params.slug)) {
    return { notFound: true };
  }
  const result = await getNovelChapter(params.slug);
  if (!result) {
    return { notFound: true };
  }
  return {
    props: result,
  };
};
