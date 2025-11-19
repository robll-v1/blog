import { contactInfo } from '@/data/site';

export default function ContactPage() {
  return (
    <div className="grid gap-8 rounded-3xl border border-white/10 bg-black/30 p-8 md:grid-cols-2">
      <div>
        <p className="text-xs uppercase tracking-[0.4em] text-slate-500">/ contact</p>
        <h1 className="text-3xl font-semibold text-white">保持联络</h1>
        <p className="mt-3 text-sm text-slate-300">
          有故事想合作？想订制角色设定或画集？直接写信给我，也可以通过 Matrix 或社交平台投递简要需求。
        </p>
        <div className="mt-6 space-y-2 text-sm text-slate-200">
          <p>邮箱 · {contactInfo.email}</p>
          <p>Matrix · {contactInfo.matrix}</p>
        </div>
      </div>
      <div className="rounded-2xl border border-white/10 bg-black/40 p-6">
        <h2 className="text-lg font-semibold text-white">常见需求</h2>
        <ul className="mt-4 space-y-3 text-sm text-slate-300">
          <li>· 小说 / 设定集排版与自建站搭建咨询</li>
          <li>· OC 角色卡模板、交互式画集策划</li>
          <li>· 赛博朋克氛围的前端主题设计</li>
        </ul>
        <p className="mt-6 text-xs uppercase tracking-[0.4em] text-slate-500">Social</p>
        <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-200">
          {contactInfo.socials.map((social) => (
            <a key={social.label} href={social.href} target="_blank" className="hover:text-synth-blue">
              {social.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
