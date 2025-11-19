interface TagListProps {
  tags: string[];
}

export function TagList({ tags }: TagListProps) {
  if (!tags?.length) return null;
  return (
    <ul className="flex flex-wrap gap-2 text-[11px] uppercase tracking-widest text-slate-400">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full border border-white/10 px-3 py-1">
          {tag}
        </li>
      ))}
    </ul>
  );
}
