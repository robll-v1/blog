import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { getOcs, type OCMeta } from '@/lib/contentLoader';
import { SectionHeader } from '@/components/SectionHeader';
import { TagList } from '@/components/TagList';

type Props = {
  ocs: Awaited<ReturnType<typeof getOcs>>;
};

export default function OCsPage({ ocs }: Props) {
  return (
    <div className="space-y-8">
      <SectionHeader
        title="自设志"
        subtitle="角色档案、设定碎片、剧情钩子全部聚合在这里。"
      />
      <div className="grid gap-4 md:grid-cols-2">
        {ocs.map((oc) => (
          <CharacterCard key={oc.slug} oc={oc} />
        ))}
      </div>
    </div>
  );
}

function CharacterCard({ oc }: { oc: OCMeta }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-black/40 p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-slate-500">{oc.alignment}</p>
          <h2 className="text-xl font-semibold text-white">{oc.name}</h2>
          <p className="text-sm text-slate-300">{oc.role}</p>
        </div>
        <span className="h-4 w-16 rounded-full" style={{ background: `linear-gradient(90deg, transparent, ${oc.accent})` }} />
      </div>
      <TagList tags={oc.tags} />
      <Link href={`/ocs/${oc.slug}`} className="mt-4 inline-block text-xs uppercase tracking-widest text-synth-blue">
        查看详情 →
      </Link>
    </article>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const ocs = await getOcs();
  return { props: { ocs } };
};
