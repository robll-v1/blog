export default function AboutPage() {
  return (
    <div className="space-y-6 rounded-3xl border border-white/10 bg-black/30 p-8">
      <p className="text-xs uppercase tracking-[0.4em] text-slate-500">/ about</p>
      <h1 className="text-3xl font-semibold text-white">关于本站</h1>
      <p className="text-sm text-slate-300">
        这是一个面向作者 / 插画师 / 世界观控的多合一创作空间。结构基于 Next.js + Tailwind CSS +
        MDX，数据全部来自 `content/` 目录中的 JSON 与 MDX 文件。换句话说，只要能编辑文本，就能持续扩建这座赛博朋克小宇宙。
      </p>
      <ul className="space-y-3 text-sm text-slate-300">
        <li>· 小说、OC、画集、日志各自独立，互相引用也不费力。</li>
        <li>· 所有页面都使用静态生成，可以部署到任何支持 Node 的平台。</li>
        <li>· 颜色、字体已封装在 Tailwind 主题里，只需修改配置即可换肤。</li>
      </ul>
      <p className="text-sm text-slate-400">
        想把它接入 CMS、数据库或上传后台？直接在 `src/lib/contentLoader.ts` 中扩展数据源即可。
      </p>
    </div>
  );
}
