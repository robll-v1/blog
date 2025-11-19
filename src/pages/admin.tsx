import { useEffect, useState } from 'react';

type UploadChapter = {
  slug: string;
  title: string;
};

type UploadSeries = {
  slug: string;
  title: string;
  status: string;
  chapters: UploadChapter[];
};

const defaultSeriesForm = {
  title: '',
  slug: '',
  tagline: '',
  status: 'Ongoing',
  tags: '',
  accent: '#ff5de9',
  coverColor: '#0f172a',
  city: '',
};

const defaultChapterForm = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  timeline: '',
  location: '',
};

export default function AdminPage() {
  const [seriesList, setSeriesList] = useState<UploadSeries[]>([]);
  const [seriesForm, setSeriesForm] = useState(defaultSeriesForm);
  const [firstChapter, setFirstChapter] = useState(defaultChapterForm);
  const [existingChapterForm, setExistingChapterForm] = useState({
    seriesSlug: '',
    ...defaultChapterForm,
  });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSeries();
  }, []);

  const loadSeries = async () => {
    try {
      const res = await fetch('/api/admin/novels');
      const data = await res.json();
      if (res.ok) {
        setSeriesList(data.series ?? []);
        if (!existingChapterForm.seriesSlug && data.series?.length) {
          setExistingChapterForm((prev) => ({ ...prev, seriesSlug: data.series[0].slug }));
        }
      } else {
        setError(data.message ?? '无法读取系列列表');
      }
    } catch (err) {
      console.error(err);
      setError('读取系列失败，请检查终端日志。');
    }
  };

  const handleCreateSeries = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/novels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createSeries',
          series: seriesForm,
          chapter: firstChapter,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message ?? '已创建。');
        setSeriesForm(defaultSeriesForm);
        setFirstChapter(defaultChapterForm);
        await loadSeries();
      } else {
        setError(data.message ?? '创建失败。');
      }
    } catch (err) {
      console.error(err);
      setError('创建失败，请查看控制台。');
    } finally {
      setLoading(false);
    }
  };

  const handleAddChapter = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/novels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'addChapter',
          seriesSlug: existingChapterForm.seriesSlug,
          chapter: {
            title: existingChapterForm.title,
            slug: existingChapterForm.slug,
            excerpt: existingChapterForm.excerpt,
            content: existingChapterForm.content,
            timeline: existingChapterForm.timeline,
            location: existingChapterForm.location,
          },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message ?? '已添加章节。');
        setExistingChapterForm((prev) => ({
          ...prev,
          title: '',
          slug: '',
          excerpt: '',
          content: '',
          timeline: '',
          location: '',
        }));
        await loadSeries();
      } else {
        setError(data.message ?? '添加章节失败。');
      }
    } catch (err) {
      console.error(err);
      setError('添加章节失败，请查看控制台。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="rounded-3xl border border-white/10 bg-black/30 p-6">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-400">/ admin</p>
        <h1 className="text-3xl font-semibold text-white">内容管理（本地）</h1>
        <p className="text-sm text-slate-300">
          这是一个仅在 localhost 可用的小型后台。所有数据会写入 `uploads/novels` 目录，你可以直接在这里创建小说系列或继续追加章节，无需重新构建。
        </p>
      </header>

      {message && <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-200">{message}</div>}
      {error && <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">{error}</div>}

      <section className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleCreateSeries} className="space-y-4 rounded-3xl border border-white/10 bg-black/30 p-6">
          <h2 className="text-xl font-semibold text-white">创建新的小说系列</h2>

          <label className="block text-sm text-slate-300">
            系列标题
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
              value={seriesForm.title}
              onChange={(e) => setSeriesForm((prev) => ({ ...prev, title: e.target.value }))}
              required
            />
          </label>

          <label className="block text-sm text-slate-300">
            系列 slug（可留空自动生成）
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
              value={seriesForm.slug}
              onChange={(e) => setSeriesForm((prev) => ({ ...prev, slug: e.target.value }))}
            />
          </label>

          <label className="block text-sm text-slate-300">
            标签（逗号分隔）
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
              value={seriesForm.tags}
              onChange={(e) => setSeriesForm((prev) => ({ ...prev, tags: e.target.value }))}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-slate-300">
              状态
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
                value={seriesForm.status}
                onChange={(e) => setSeriesForm((prev) => ({ ...prev, status: e.target.value }))}
              />
            </label>
            <label className="block text-sm text-slate-300">
              城市/舞台
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
                value={seriesForm.city}
                onChange={(e) => setSeriesForm((prev) => ({ ...prev, city: e.target.value }))}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-slate-300">
              主题颜色
              <input
                type="color"
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-black/40 p-1"
                value={seriesForm.accent}
                onChange={(e) => setSeriesForm((prev) => ({ ...prev, accent: e.target.value }))}
              />
            </label>
            <label className="block text-sm text-slate-300">
              封面底色
              <input
                type="color"
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-black/40 p-1"
                value={seriesForm.coverColor}
                onChange={(e) => setSeriesForm((prev) => ({ ...prev, coverColor: e.target.value }))}
              />
            </label>
          </div>

          <label className="block text-sm text-slate-300">
            系列介绍
            <textarea
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
              rows={3}
              value={seriesForm.tagline}
              onChange={(e) => setSeriesForm((prev) => ({ ...prev, tagline: e.target.value }))}
            />
          </label>

          <div className="rounded-2xl border border-white/10 bg-black/20 p-4 space-y-4">
            <h3 className="text-lg font-semibold text-white">首章设置</h3>
            <label className="block text-sm text-slate-300">
              章节标题
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
                value={firstChapter.title}
                onChange={(e) => setFirstChapter((prev) => ({ ...prev, title: e.target.value }))}
                required
              />
            </label>
            <label className="block text-sm text-slate-300">
              章节 slug（可留空自动生成）
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
                value={firstChapter.slug}
                onChange={(e) => setFirstChapter((prev) => ({ ...prev, slug: e.target.value }))}
              />
            </label>
            <label className="block text-sm text-slate-300">
              摘要
              <textarea
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
                rows={2}
                value={firstChapter.excerpt}
                onChange={(e) => setFirstChapter((prev) => ({ ...prev, excerpt: e.target.value }))}
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-slate-300">
                Timeline
                <input
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
                  value={firstChapter.timeline}
                  onChange={(e) => setFirstChapter((prev) => ({ ...prev, timeline: e.target.value }))}
                />
              </label>
              <label className="block text-sm text-slate-300">
                Location
                <input
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
                  value={firstChapter.location}
                  onChange={(e) => setFirstChapter((prev) => ({ ...prev, location: e.target.value }))}
                />
              </label>
            </div>
            <label className="block text-sm text-slate-300">
              正文（支持 MDX 语法）
              <textarea
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
                rows={6}
                value={firstChapter.content}
                onChange={(e) => setFirstChapter((prev) => ({ ...prev, content: e.target.value }))}
                required
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-synth-pink py-2 text-sm font-semibold uppercase tracking-widest text-black disabled:opacity-50"
            disabled={loading}
          >
            创建系列
          </button>
        </form>

        <form onSubmit={handleAddChapter} className="space-y-4 rounded-3xl border border-white/10 bg-black/30 p-6">
          <h2 className="text-xl font-semibold text-white">为已有系列追加章节</h2>

          <label className="block text-sm text-slate-300">
            选择系列
            <select
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
              value={existingChapterForm.seriesSlug}
              onChange={(e) => setExistingChapterForm((prev) => ({ ...prev, seriesSlug: e.target.value }))}
              required
            >
              {seriesList.length === 0 && <option value="">暂无后台创建的系列</option>}
              {seriesList.map((series) => (
                <option key={series.slug} value={series.slug}>
                  {series.title}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm text-slate-300">
            章节标题
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
              value={existingChapterForm.title}
              onChange={(e) => setExistingChapterForm((prev) => ({ ...prev, title: e.target.value }))}
              required
            />
          </label>

          <label className="block text-sm text-slate-300">
            slug（可留空，自定义章节 URL）
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
              value={existingChapterForm.slug}
              onChange={(e) => setExistingChapterForm((prev) => ({ ...prev, slug: e.target.value }))}
            />
          </label>

          <label className="block text-sm text-slate-300">
            章节摘要
            <textarea
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
              rows={2}
              value={existingChapterForm.excerpt}
              onChange={(e) => setExistingChapterForm((prev) => ({ ...prev, excerpt: e.target.value }))}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-slate-300">
              Timeline
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
                value={existingChapterForm.timeline}
                onChange={(e) => setExistingChapterForm((prev) => ({ ...prev, timeline: e.target.value }))}
              />
            </label>
            <label className="block text-sm text-slate-300">
              Location
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
                value={existingChapterForm.location}
                onChange={(e) => setExistingChapterForm((prev) => ({ ...prev, location: e.target.value }))}
              />
            </label>
          </div>

          <label className="block text-sm text-slate-300">
            正文（支持 MDX 语法）
            <textarea
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2 text-white"
              rows={6}
              value={existingChapterForm.content}
              onChange={(e) => setExistingChapterForm((prev) => ({ ...prev, content: e.target.value }))}
              required
            />
          </label>

          <button
            type="submit"
            className="w-full rounded-full bg-synth-pink py-2 text-sm font-semibold uppercase tracking-widest text-black disabled:opacity-50"
            disabled={loading}
          >
            添加章节
          </button>
        </form>
      </section>
    </div>
  );
}

