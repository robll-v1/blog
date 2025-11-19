import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { getGalleryProject } from '@/lib/contentLoader';

type Props = {
  project: NonNullable<Awaited<ReturnType<typeof getGalleryProject>>>;
};

export default function GalleryProjectPage({ project }: Props) {
  return (
    <article className="space-y-8">
      <header className="rounded-3xl border border-white/10 bg-black/30 p-6">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Gallery</p>
        <h1 className="text-3xl font-semibold text-white">{project.title}</h1>
        <p className="text-sm text-slate-300">{project.summary}</p>
      </header>
      <div className="grid gap-5 md:grid-cols-2">
        {project.shots.map((shot) => (
          <div key={shot.id} className="rounded-3xl border border-white/10 bg-black/40 p-5">
            <div
              className="h-48 w-full rounded-2xl"
              style={{ background: `linear-gradient(145deg, ${shot.palette[0]}, ${shot.palette[shot.palette.length - 1]})` }}
            />
            <h3 className="mt-4 text-xl font-semibold text-white">{shot.title}</h3>
            <p className="text-sm text-slate-300">{shot.description}</p>
          </div>
        ))}
      </div>
      <Link href="/gallery" className="inline-block text-xs uppercase tracking-[0.4em] text-synth-blue">
        ← 返回画廊
      </Link>
    </article>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params }) => {
  if (!params?.slug || Array.isArray(params.slug)) {
    return { notFound: true };
  }
  const project = await getGalleryProject(params.slug);
  if (!project) return { notFound: true };
  return { props: { project } };
};
