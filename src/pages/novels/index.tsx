import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { getNovels, type NovelSeries } from '@/lib/contentLoader';
import { SectionHeader } from '@/components/SectionHeader';
import { TagList } from '@/components/TagList';

type Props = {
  novels: Awaited<ReturnType<typeof getNovels>>;
};

export default function NovelsPage({ novels }: Props) {
  return (
    <div className="space-y-10">
      <div className="rounded-3xl border border-white/10 bg-black/30 p-8">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-400">/ novels</p>
        <h1 className="text-3xl font-semibold text-white">小说馆</h1>
        <p className="mt-2 text-sm text-slate-300">
          所有章节均存储在 `content/novels/**` 中，支持 MDX 语法与 JSON 元数据。想新增系列？复制一份 meta.json 即可。
        </p>
      </div>

      <div className="space-y-8">
        {novels.map((series) => (
          <SeriesCard key={series.slug} series={series} />
        ))}
      </div>
    </div>
  );
}

function SeriesCard({ series }: { series: NovelSeries }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-black/40 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">{series.city}</p>
          <h2 className="text-2xl font-semibold text-white">{series.title}</h2>
          <p className="text-sm text-slate-300">{series.tagline}</p>
        </div>
        <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-widest text-slate-400">
          {series.status}
        </span>
      </div>
      <TagList tags={series.tags} />
      <div className="mt-5 space-y-4">
        <SectionHeader title="章节" subtitle="按照 meta.json 中的顺序渲染" />
        <ol className="space-y-3">
          {series.chapters.map((chapter, index) => (
            <li
              key={chapter.slug}
              className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-black/30 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-slate-500">#{index + 1}</p>
                <Link href={`/novels/${chapter.slug}`} className="text-lg font-semibold text-white hover:text-synth-blue">
                  {chapter.title}
                </Link>
                <p className="text-sm text-slate-300">{chapter.excerpt}</p>
              </div>
              <Link
                href={`/novels/${chapter.slug}`}
                className="text-xs uppercase tracking-widest text-synth-pink hover:text-white"
              >
                阅读 →
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const novels = await getNovels();
  return { props: { novels } };
};
