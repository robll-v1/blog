import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { serialize } from 'next-mdx-remote/serialize';
import type { MDXRemoteSerializeResult } from 'next-mdx-remote';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import readingTime from 'reading-time';

export interface ChapterMeta {
  slug: string;
  title: string;
  file: string;
  excerpt: string;
}

export interface NovelSeries {
  slug: string;
  title: string;
  tagline: string;
  status: string;
  tags: string[];
  accent: string;
  coverColor: string;
  city: string;
  chapters: ChapterMeta[];
}

export interface OCMeta {
  slug: string;
  name: string;
  role: string;
  alignment?: string;
  accent: string;
  tags: string[];
  file: string;
}

export interface GalleryShot {
  id: string;
  title: string;
  description: string;
  palette: string[];
}

export interface GalleryProject {
  slug: string;
  title: string;
  summary: string;
  accent: string;
  shots: GalleryShot[];
}

export interface JournalEntryMeta {
  slug: string;
  title: string;
  summary: string;
  published: string;
  tags: string[];
  file: string;
}

export interface LoadedMDX {
  source: MDXRemoteSerializeResult;
  frontmatter: Record<string, any>;
  readingTime: number;
}

const CONTENT_ROOT = path.join(process.cwd(), 'content');
const NOVEL_DIR = path.join(CONTENT_ROOT, 'novels');
const OC_DIR = path.join(CONTENT_ROOT, 'ocs');
const GALLERY_DIR = path.join(CONTENT_ROOT, 'gallery');
const JOURNAL_DIR = path.join(CONTENT_ROOT, 'journal');
const UPLOAD_ROOT = path.join(process.cwd(), 'uploads');
const UPLOAD_NOVEL_DIR = path.join(UPLOAD_ROOT, 'novels');
const NOVEL_DIRS = [NOVEL_DIR, UPLOAD_NOVEL_DIR];

async function loadJSON<T>(filePath: string): Promise<T> {
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw) as T;
}

async function loadMDX(filePath: string): Promise<LoadedMDX> {
  const raw = await fs.readFile(filePath, 'utf8');
  const { content, data } = matter(raw);
  const mdxSource = await serialize(content, {
    mdxOptions: {
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        rehypeSlug,
        [rehypeAutolinkHeadings, { properties: { className: ['anchor-link'] } }],
      ],
    },
    parseFrontmatter: false,
  });

  const stats = readingTime(content);

  return {
    source: mdxSource,
    frontmatter: data,
    readingTime: Math.ceil(stats.minutes),
  };
}

async function readDirEntries(dir: string) {
  try {
    return await fs.readdir(dir, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function loadSeriesFromDir(dir: string): Promise<NovelSeries[]> {
  const dirents = await readDirEntries(dir);
  const series = await Promise.all(
    dirents
      .filter((dirent) => dirent.isDirectory())
      .map(async (dirent) => {
        const metaPath = path.join(dir, dirent.name, 'meta.json');
        let meta: Omit<NovelSeries, 'chapters'> & { chapters: (Omit<ChapterMeta, 'file'> & { file: string })[] };
        try {
          meta = await loadJSON(metaPath);
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return null;
          }
          throw error;
        }

        const chapters: ChapterMeta[] = meta.chapters.map((chapter) => ({
          ...chapter,
          file: path.join(dir, dirent.name, chapter.file),
        }));

        return {
          ...meta,
          chapters,
        } satisfies NovelSeries;
      })
  );

  return series.filter((item): item is NovelSeries => Boolean(item));
}

export async function getNovels(): Promise<NovelSeries[]> {
  const loaded = await Promise.all(NOVEL_DIRS.map((dir) => loadSeriesFromDir(dir)));
  return loaded.flat().sort((a, b) => a.title.localeCompare(b.title));
}

export async function getNovelChapter(slug: string) {
  const novels = await getNovels();
  for (const series of novels) {
    const chapter = series.chapters.find((c) => c.slug === slug);
    if (chapter) {
      const mdx = await loadMDX(chapter.file);
      return { series, chapter, mdx };
    }
  }
  return null;
}

export async function getOcs(): Promise<OCMeta[]> {
  const entries = await fs.readdir(OC_DIR, { withFileTypes: true });
  const ocs: OCMeta[] = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.mdx')) continue;
    const filePath = path.join(OC_DIR, entry.name);
    const raw = await fs.readFile(filePath, 'utf8');
    const { data } = matter(raw);

    if (!data.slug) {
      data.slug = entry.name.replace(/\.mdx$/, '');
    }

    ocs.push({
      slug: data.slug,
      name: data.name ?? data.slug,
      role: data.role ?? '角色',
      alignment: data.alignment,
      accent: data.accent ?? '#6de3ff',
      tags: data.tags ?? [],
      file: filePath,
    });
  }

  return ocs;
}

export async function getOcProfile(slug: string) {
  const ocs = await getOcs();
  const profile = ocs.find((oc) => oc.slug === slug);
  if (!profile) return null;
  const mdx = await loadMDX(profile.file);
  return { profile, mdx };
}

export async function getGalleryProjects(): Promise<GalleryProject[]> {
  const dirents = await fs.readdir(GALLERY_DIR, { withFileTypes: true });
  const projects = await Promise.all(
    dirents
      .filter((dirent) => dirent.isDirectory())
      .map(async (dirent) => {
        const meta = await loadJSON<GalleryProject>(path.join(GALLERY_DIR, dirent.name, 'meta.json'));
        return meta;
      })
  );

  return projects;
}

export async function getGalleryProject(slug: string) {
  const projects = await getGalleryProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}

export async function getJournalEntries(): Promise<JournalEntryMeta[]> {
  const files = await fs.readdir(JOURNAL_DIR, { withFileTypes: true });
  const entries: JournalEntryMeta[] = [];

  for (const file of files) {
    if (!file.isFile() || !file.name.endsWith('.mdx')) continue;
    const filePath = path.join(JOURNAL_DIR, file.name);
    const raw = await fs.readFile(filePath, 'utf8');
    const { data } = matter(raw);
    const slug = data.slug ?? file.name.replace(/\.mdx$/, '');
    entries.push({
      slug,
      title: data.title ?? slug,
      summary: data.summary ?? '',
      published: data.published ?? new Date().toISOString(),
      tags: data.tags ?? [],
      file: filePath,
    });
  }

  return entries.sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
}

export async function getJournalEntry(slug: string) {
  const entries = await getJournalEntries();
  const entry = entries.find((item) => item.slug === slug);
  if (!entry) return null;
  const mdx = await loadMDX(entry.file);
  return { entry, mdx };
}
