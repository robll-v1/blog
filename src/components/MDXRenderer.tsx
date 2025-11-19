import type { MDXRemoteSerializeResult } from 'next-mdx-remote';
import { MDXRemote } from 'next-mdx-remote';

const components = {
  h2: (props: any) => <h2 className="mt-12 text-3xl font-semibold text-white" {...props} />,
  h3: (props: any) => <h3 className="mt-10 text-2xl font-semibold text-white" {...props} />,
  p: (props: any) => <p className="mt-4 leading-relaxed text-slate-200" {...props} />,
  blockquote: (props: any) => (
    <blockquote className="mt-6 border-l-4 border-synth-blue/50 pl-4 text-slate-200/90 italic" {...props} />
  ),
  ul: (props: any) => <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-200" {...props} />,
  ol: (props: any) => <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-200" {...props} />,
  code: (props: any) => (
    <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-synth-blue" {...props} />
  ),
};

interface MDXRendererProps {
  source: MDXRemoteSerializeResult;
}

export function MDXRenderer({ source }: MDXRendererProps) {
  return (
    <div className="prose prose-invert max-w-none prose-headings:tracking-tight prose-p:text-slate-200">
      <MDXRemote {...source} components={components} />
    </div>
  );
}
