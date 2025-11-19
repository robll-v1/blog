import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs/promises';
import path from 'path';
import type { ChapterMeta, NovelSeries } from '@/lib/contentLoader';

const UPLOAD_NOVEL_DIR = path.join(process.cwd(), 'uploads', 'novels');

type SuccessfulResponse = {
  success: true;
  message: string;
  series?: NovelSeries[];
};

type ErrorResponse = {
  success: false;
  message: string;
};

type CreateSeriesPayload = {
  action: 'createSeries';
  series: {
    title: string;
    slug?: string;
    tagline?: string;
    status?: string;
    tags?: string;
    accent?: string;
    coverColor?: string;
    city?: string;
  };
  chapter: {
    title: string;
    slug?: string;
    excerpt?: string;
    content: string;
    timeline?: string;
    location?: string;
  };
};

type AddChapterPayload = {
  action: 'addChapter';
  seriesSlug: string;
  chapter: CreateSeriesPayload['chapter'];
};

const isCreateSeriesPayload = (body: any): body is CreateSeriesPayload => body?.action === 'createSeries';
const isAddChapterPayload = (body: any): body is AddChapterPayload => body?.action === 'addChapter';

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'untitled';
}

function escapeFrontmatter(value?: string) {
  if (!value) return '';
  return value.replace(/\"/g, '\\"');
}

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

async function readUploadSeries(): Promise<NovelSeries[]> {
  try {
    const dirents = await fs.readdir(UPLOAD_NOVEL_DIR, { withFileTypes: true });
    const series = await Promise.all(
      dirents
        .filter((dirent) => dirent.isDirectory())
        .map(async (dirent) => {
          const metaPath = path.join(UPLOAD_NOVEL_DIR, dirent.name, 'meta.json');
          try {
            const raw = await fs.readFile(metaPath, 'utf8');
            return JSON.parse(raw) as NovelSeries;
          } catch {
            return null;
          }
        })
    );
    return series.filter((item): item is NovelSeries => Boolean(item));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function writeChapterFile(
  dir: string,
  fileName: string,
  chapter: CreateSeriesPayload['chapter']
) {
  const frontmatter = [
    '---',
    `title: "${escapeFrontmatter(chapter.title)}"`,
    `timeline: "${escapeFrontmatter(chapter.timeline)}"`,
    `location: "${escapeFrontmatter(chapter.location)}"`,
    '---',
    '',
    chapter.content ?? '',
    '',
  ].join('\n');

  await fs.writeFile(path.join(dir, fileName), frontmatter, 'utf8');
}

async function handleCreateSeries(body: CreateSeriesPayload, res: NextApiResponse<SuccessfulResponse | ErrorResponse>) {
  const title = body.series?.title?.trim();
  const chapterTitle = body.chapter?.title?.trim();
  if (!title || !chapterTitle || !body.chapter?.content) {
    res.status(400).json({ success: false, message: '请提供系列标题、章节标题和章节内容。' });
    return;
  }

  const seriesSlug = slugify(body.series.slug || title);
  const chapterSlug = slugify(body.chapter.slug || chapterTitle);
  const chapterFile = `chapter-${chapterSlug}.mdx`;
  const seriesDir = path.join(UPLOAD_NOVEL_DIR, seriesSlug);

  await ensureDir(seriesDir);
  const metaPath = path.join(seriesDir, 'meta.json');
  try {
    await fs.access(metaPath);
    res.status(400).json({ success: false, message: '该系列已经存在。' });
    return;
  } catch {
    // ok, new series
  }

  const tags =
    body.series.tags
      ?.split(',')
      .map((tag) => tag.trim())
      .filter(Boolean) ?? [];

  const meta: NovelSeries = {
    slug: seriesSlug,
    title,
    tagline: body.series.tagline ?? '',
    status: body.series.status ?? 'Ongoing',
    tags,
    accent: body.series.accent ?? '#ff5de9',
    coverColor: body.series.coverColor ?? '#0f172a',
    city: body.series.city ?? 'Unknown',
    chapters: [
      {
        slug: chapterSlug,
        title: chapterTitle,
        excerpt: body.chapter.excerpt ?? '',
        file: chapterFile,
      },
    ],
  };

  await fs.writeFile(metaPath, JSON.stringify(meta, null, 2), 'utf8');
  await writeChapterFile(seriesDir, chapterFile, body.chapter);

  res.status(200).json({ success: true, message: '已创建新系列。' });
}

async function handleAddChapter(body: AddChapterPayload, res: NextApiResponse<SuccessfulResponse | ErrorResponse>) {
  const slug = slugify(body.seriesSlug);
  const chapterTitle = body.chapter?.title?.trim();
  if (!slug || !chapterTitle || !body.chapter?.content) {
    res.status(400).json({ success: false, message: '请提供系列和章节的完整信息。' });
    return;
  }

  const seriesDir = path.join(UPLOAD_NOVEL_DIR, slug);
  const metaPath = path.join(seriesDir, 'meta.json');

  let metaRaw: string;
  try {
    metaRaw = await fs.readFile(metaPath, 'utf8');
  } catch {
    res.status(404).json({ success: false, message: '找不到该系列，或该系列不是通过后台创建的。' });
    return;
  }

  const meta = JSON.parse(metaRaw) as NovelSeries;
  const chapterSlug = slugify(body.chapter.slug || chapterTitle);
  if (meta.chapters.some((chapter) => chapter.slug === chapterSlug)) {
    res.status(400).json({ success: false, message: '该章节 slug 已存在。' });
    return;
  }

  const chapterFile = `chapter-${chapterSlug}.mdx`;
  const chapterEntry: ChapterMeta = {
    slug: chapterSlug,
    title: chapterTitle,
    excerpt: body.chapter.excerpt ?? '',
    file: chapterFile,
  };

  meta.chapters.push(chapterEntry);
  await fs.writeFile(metaPath, JSON.stringify(meta, null, 2), 'utf8');
  await writeChapterFile(seriesDir, chapterFile, body.chapter);

  res.status(200).json({ success: true, message: '已添加新章节。' });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<SuccessfulResponse | ErrorResponse>) {
  try {
    if (req.method === 'GET') {
      const series = await readUploadSeries();
      res.status(200).json({ success: true, message: 'ok', series });
      return;
    }

    if (req.method === 'POST') {
      const body = req.body;
      if (isCreateSeriesPayload(body)) {
        await handleCreateSeries(body, res);
        return;
      }
      if (isAddChapterPayload(body)) {
        await handleAddChapter(body, res);
        return;
      }
      res.status(400).json({ success: false, message: '不支持的操作。' });
      return;
    }

    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).json({ success: false, message: 'Method Not Allowed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: '服务器处理失败，请检查本地控制台。' });
  }
}
