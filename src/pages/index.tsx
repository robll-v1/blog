import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { heroContent } from '@/data/site';
import { SectionHeader } from '@/components/SectionHeader';
import { TagList } from '@/components/TagList';
import {
  getGalleryProjects,
  getJournalEntries,
  getNovels,
  getOcs,
  type GalleryProject,
  type JournalEntryMeta,
  type NovelSeries,
  type OCMeta,
} from '@/lib/contentLoader';
import { formatDate } from '@/lib/utils';

type HomeProps = {
  novels: Awaited<ReturnType<typeof getNovels>>;
  ocs: Awaited<ReturnType<typeof getOcs>>;
  galleries: Awaited<ReturnType<typeof getGalleryProjects>>;
  journal: Awaited<ReturnType<typeof getJournalEntries>>;
};

export default function Home({ novels, ocs, galleries, journal }: HomeProps) {
  return (
    <div className="space-y-14">
      <section className="grid gap-6 rounded-3xl border border-white/10 bg-surface-100 p-8 text-white lg:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">/ aurora</p>
          <h1 className="mt-4 text-4xl font-semibold text-white">{heroContent.title}</h1>
          <p className="mt-4 text-lg text-slate-300">{heroContent.subtitle}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {heroContent.ctas.map((cta) => (
              <Link
                key={cta.href}
                href={cta.href}
                className={
                  cta.primary
                    ? 'rounded-full bg-synth-pink px-5 py-2 text-xs font-semibold uppercase tracking-widest text-black shadow-neon'
                    : 'rounded-full border border-white/20 px-5 py-2 text-xs uppercase tracking-widest text-slate-200 hover:border-synth-blue hover:text-synth-blue'
                }
              >
                {cta.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="grid gap-4 rounded-2xl bg-gradient-to-br from-surface-200 to-black/60 p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Live stats</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {heroContent.stats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-white/10 bg-black/40 p-4">
                <p className="text-2xl font-semibold text-white">{stat.value}</p>
                <p className="text-xs uppercase tracking-widest text-slate-400">{stat.label}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400">
            所有内容都来自 `content/` 下的 MDX/JSON 文件，随时可以扩写、替换或由 CMS 驱动。
          </p>
        </div>
      </section>

      <section>
        <SectionHeader
          title="小说馆 · Novels"
          subtitle="世界观搭建与连载进展"
          action={{ label: '查看所有章节', href: '/novels' }}
        />
        <div className="grid gap-6 md:grid-cols-2">
          {novels.map((series) => (
            <article
              key={series.slug}
              className="rounded-3xl border border-white/10 bg-black/30 p-6 shadow-xl shadow-black/20"
              style={{ backgroundImage: `linear-gradient(145deg, ${series.coverColor}, transparent)` }}
            >
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">{series.city}</p>
              <h3 className="mt-2 text-2xl font-semibold text-white">{series.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{series.tagline}</p>
              <TagList tags={series.tags} />
              <div className="mt-4 rounded-2xl bg-black/50 p-4">
                <p className="text-xs uppercase tracking-widest text-slate-500">最新章节</p>
                <Link
                  href={`/novels/${series.chapters[0].slug}`}
                  className="mt-1 block text-lg font-semibold text-synth-blue hover:text-white"
                >
                  {series.chapters[0].title}
                </Link>
                <p className="text-sm text-slate-300 line-clamp-2">{series.chapters[0].excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          title="自设志 · Original Characters"
          subtitle="角色卡展示与灵感碎片"
          action={{ label: '角色档案', href: '/ocs' }}
        />
        <div className="grid gap-4 md:grid-cols-2">
          {ocs.map((oc) => (
            <article key={oc.slug} className="rounded-3xl border border-white/10 bg-black/40 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{oc.alignment}</p>
                  <h3 className="text-xl font-semibold text-white">{oc.name}</h3>
                </div>
                <span className="h-3 w-3 rounded-full shadow-neon" style={{ backgroundColor: oc.accent }} />
              </div>
              <p className="text-sm text-slate-300">{oc.role}</p>
              <TagList tags={oc.tags} />
              <Link href={`/ocs/${oc.slug}`} className="mt-4 inline-block text-xs uppercase tracking-widest text-synth-blue">
                查看档案 →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          title="画廊 · Gallery"
          subtitle="视觉试验与配色草图"
          action={{ label: '所有画集', href: '/gallery' }}
        />
        <div className="grid gap-4 md:grid-cols-2">
          {galleries.map((project) => (
            <Link
              key={project.slug}
              href={`/gallery/${project.slug}`}
              className="rounded-3xl border border-white/10 bg-black/30 p-5 hover:border-synth-blue"
            >
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Gallery</p>
              <h3 className="text-2xl font-semibold text-white">{project.title}</h3>
              <p className="text-sm text-slate-300">{project.summary}</p>
              <div className="mt-3 flex gap-2">
                {project.shots.slice(0, 3).map((shot) => (
                  <span
                    key={shot.id}
                    className="h-10 w-full rounded-xl"
                    style={{ background: `linear-gradient(135deg, ${shot.palette[0]}, ${shot.palette[shot.palette.length - 1]})` }}
                  />
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          title="创作日志 · Journal"
          subtitle="灵感、进度与幕后记录"
          action={{ label: '阅读日志', href: '/journal' }}
        />
        <div className="space-y-4">
          {journal.map((entry) => (
            <article key={entry.slug} className="rounded-2xl border border-white/10 bg-black/30 p-5">
              <div className="flex flex-wrap items-center justify-between">
                <Link href={`/journal/${entry.slug}`} className="text-lg font-semibold text-white hover:text-synth-pink">
                  {entry.title}
                </Link>
                <span className="text-xs uppercase tracking-widest text-slate-400">
                  {formatDate(entry.published)}
                </span>
              </div>
              <p className="text-sm text-slate-300">{entry.summary}</p>
              <TagList tags={entry.tags} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps<HomeProps> = async () => {
  const [novels, ocs, galleries, journal] = await Promise.all([
    getNovels(),
    getOcs(),
    getGalleryProjects(),
    getJournalEntries(),
  ]);

  return {
    props: {
      novels: novels.slice(0, 2),
      ocs: ocs.slice(0, 2),
      galleries: galleries.slice(0, 2),
      journal: journal.slice(0, 2),
    },
  };
};
