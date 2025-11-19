import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { getGalleryProjects, type GalleryProject } from '@/lib/contentLoader';
import { SectionHeader } from '@/components/SectionHeader';

type Props = {
  projects: Awaited<ReturnType<typeof getGalleryProjects>>;
};

export default function GalleryPage({ projects }: Props) {
  return (
    <div className="space-y-8">
      <SectionHeader title="画廊" subtitle="色彩、光线与情绪的实验场" />
      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}

function ProjectCard({ project }: { project: GalleryProject }) {
  return (
    <Link
      href={`/gallery/${project.slug}`}
      className="rounded-3xl border border-white/10 bg-black/30 p-5 transition hover:border-synth-blue"
    >
      <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Project</p>
      <h2 className="text-2xl font-semibold text-white">{project.title}</h2>
      <p className="text-sm text-slate-300">{project.summary}</p>
      <div className="mt-4 flex gap-2">
        {project.shots.map((shot) => (
          <span
            key={shot.id}
            className="h-20 w-full rounded-2xl"
            style={{ background: `linear-gradient(135deg, ${shot.palette[0]}, ${shot.palette[shot.palette.length - 1]})` }}
          />
        ))}
      </div>
    </Link>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const projects = await getGalleryProjects();
  return { props: { projects } };
};
