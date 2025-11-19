import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import {
  getNovels,
  getOcs,
  getGalleryProjects,
  getJournalEntries,
} from '@/lib/contentLoader';
import { formatDate } from '@/lib/utils';

type Novels = Awaited<ReturnType<typeof getNovels>>;
type Ocs = Awaited<ReturnType<typeof getOcs>>;
type Galleries = Awaited<ReturnType<typeof getGalleryProjects>>;
type Journal = Awaited<ReturnType<typeof getJournalEntries>>;

type Props = {
  stats: {
    novelCount: number;
    ocCount: number;
    galleryCount: number;
    journalCount: number;
    latestChapter: { series: Novels[number]; chapter: Novels[number]['chapters'][number] } | null;
    latestOc: Ocs[number] | null;
    latestGallery: Galleries[number] | null;
    latestJournal: Journal[number] | null;
  };
};

export default function SummaryPage({ stats }: Props) {
  return (
    <div className="space-y-10">
      <header className="rounded-3xl border border-white/10 bg-black/30 p-8">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-500">/ summary</p>
        <h1 className="text-3xl font-semibold text-white">内容摘要</h1>
        <p className="text-sm text-slate-300">
          这是一个简化视图，集中展示每个分区的最新内容与数量概况，方便快速了解站点动态。原有页面依旧保留。
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="小说系列" value={`${stats.novelCount} 部`} href="/novels" />
        <StatCard label="角色档案" value={`${stats.ocCount} 位`} href="/ocs" />
        <StatCard label="画集项目" value={`${stats.galleryCount} 套`} href="/gallery" />
        <StatCard label="日志条目" value={`${stats.journalCount} 篇`} href="/journal" />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <SummaryCard
          title="最新小说章节"
          description={stats.latestChapter?.chapter.title ?? '暂无章节'}
          meta={stats.latestChapter ? `${stats.latestChapter.series.title} · ${stats.latestChapter.chapter.excerpt}` : ''}
          href={stats.latestChapter ? `/novels/${stats.latestChapter.chapter.slug}` : '/novels'}
        />
        <SummaryCard
          title="最新日志"
          description={stats.latestJournal?.title ?? '暂无日志'}
          meta={stats.latestJournal ? `${formatDate(stats.latestJournal.published)} · ${stats.latestJournal.summary}` : ''}
          href={stats.latestJournal ? `/journal/${stats.latestJournal.slug}` : '/journal'}
        />
        <SummaryCard
          title="最新自设"
          description={stats.latestOc?.name ?? '暂无自设'}
          meta={stats.latestOc ? `${stats.latestOc.role} · ${stats.latestOc.tags.join(' / ')}` : ''}
          href={stats.latestOc ? `/ocs/${stats.latestOc.slug}` : '/ocs'}
        />
        <SummaryCard
          title="最新画集"
          description={stats.latestGallery?.title ?? '暂无画集'}
          meta={stats.latestGallery ? stats.latestGallery.summary : ''}
          href={stats.latestGallery ? `/gallery/${stats.latestGallery.slug}` : '/gallery'}
        />
      </section>
    </div>
  );
}

function StatCard({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-white/10 bg-black/40 p-5 transition hover:border-synth-blue"
    >
      <p className="text-xs uppercase tracking-[0.4em] text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </Link>
  );
}

function SummaryCard({ title, description, meta, href }: { title: string; description: string; meta: string; href: string }) {
  return (
    <Link href={href} className="rounded-3xl border border-white/10 bg-black/30 p-6 hover:border-synth-pink">
      <p className="text-xs uppercase tracking-[0.4em] text-slate-400">{title}</p>
      <h2 className="mt-2 text-2xl font-semibold text-white">{description}</h2>
      <p className="text-sm text-slate-300">{meta}</p>
    </Link>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const [novels, ocs, galleries, journal] = await Promise.all([
    getNovels(),
    getOcs(),
    getGalleryProjects(),
    getJournalEntries(),
  ]);

  const latestChapter = novels
    .map((series) => ({ series, chapter: series.chapters[0] }))
    .filter((item) => item.chapter)
    .at(0) ?? null;

  return {
    props: {
      stats: {
        novelCount: novels.length,
        ocCount: ocs.length,
        galleryCount: galleries.length,
        journalCount: journal.length,
        latestChapter,
        latestOc: ocs.at(0) ?? null,
        latestGallery: galleries.at(0) ?? null,
        latestJournal: journal.at(0) ?? null,
      },
    },
  };
};
