import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { getOcProfile } from '@/lib/contentLoader';
import { MDXRenderer } from '@/components/MDXRenderer';
import { TagList } from '@/components/TagList';

type ProfileResult = NonNullable<Awaited<ReturnType<typeof getOcProfile>>>;

type Props = ProfileResult;

export default function OCProfilePage({ profile, mdx }: Props) {
  return (
    <article className="space-y-8">
      <header className="rounded-3xl border border-white/10 bg-black/30 p-6">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-500">{profile.alignment}</p>
        <h1 className="text-3xl font-semibold text-white">{profile.name}</h1>
        <p className="text-sm text-slate-300">{profile.role}</p>
        <TagList tags={profile.tags} />
      </header>
      <MDXRenderer source={mdx.source} />
      <Link href="/ocs" className="inline-block text-xs uppercase tracking-[0.4em] text-synth-blue">
        ← 返回自设列表
      </Link>
    </article>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params }) => {
  if (!params?.slug || Array.isArray(params.slug)) {
    return { notFound: true };
  }
  const result = await getOcProfile(params.slug);
  if (!result) return { notFound: true };
  return { props: result };
};
