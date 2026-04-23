import { ExamplePrompts } from "@/components/example-prompts";
import { officialAssets } from "@/lib/official-assets";
import type { ChatModeId } from "@/lib/chat-modes";

const features = [
  {
    title: "多模式对话",
    text: "覆盖赛事精神、英雄精神、战队选手、玩家羁绊、电竞文旅与热血表达，多种方向自由切换。"
  },
  {
    title: "情绪与共鸣",
    text: "不只回答问题，也接住你的热血、低谷、回忆与陪伴感。"
  },
  {
    title: "内容生成",
    text: "支持应援语、口号、朋友圈文案、短视频文案等多种热血表达生成。"
  },
  {
    title: "沉浸式体验",
    text: "把王者荣耀里的赛场、角色、搭子关系和城市观赛体验，串成更有代入感的互动旅程。"
  }
];

interface SidebarProps {
  mode: ChatModeId;
}

export function Sidebar({ mode }: SidebarProps) {
  return (
    <aside className="soft-enter flex flex-col overflow-hidden rounded-lg border border-white/10 bg-graphite-900/86 shadow-panel lg:min-h-[calc(100vh-128px)]">
      <div className="relative min-h-52 overflow-hidden border-b border-white/10">
        <img
          src={officialAssets.sidebarHero}
          alt="王者荣耀官方英雄视觉"
          className="arena-mask h-72 w-full object-cover opacity-78"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_22%,rgba(217,75,68,0.22),transparent_28%),radial-gradient(circle_at_82%_18%,rgba(90,167,255,0.2),transparent_30%),linear-gradient(180deg,rgba(17,17,15,0.12),rgba(17,17,15,0.94))]" />
        <div className="absolute left-5 top-5 flex items-center gap-3">
          <img
            src={officialAssets.kplLogo}
            alt="KPL 官方 logo"
            className="h-10 w-10 rounded-lg bg-black/24 p-1.5 backdrop-blur-sm"
          />
          <img
            src={officialAssets.pvpLogo}
            alt="王者荣耀官方 logo"
            className="h-9 w-auto object-contain opacity-92"
          />
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rally-gold drop-shadow-[0_0_16px_rgba(246,203,90,0.18)]">
            Official KPL Moodboard
          </p>
          <h2 className="mt-2 text-xl font-semibold text-rally-paper">
            让每一次提问都像走进赛场
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-rally-paper/64">
            从热血叙事到情绪鼓励，把每一次对话都变成更有代入感的赛事表达。
          </p>
        </div>
      </div>

      <div className="scroll-area flex-1 space-y-8 overflow-y-auto p-5">
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-rally-paper">功能亮点</h3>
          <div className="grid gap-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-lg border border-white/10 bg-white/[0.045] p-4 transition hover:border-rally-gold/30 hover:bg-white/[0.065]"
              >
                <p className="text-sm font-medium text-rally-paper">{feature.title}</p>
                <p className="mt-1.5 text-sm leading-6 text-rally-paper/62">{feature.text}</p>
              </div>
            ))}
          </div>
        </section>

        <ExamplePrompts mode={mode} />

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-rally-paper">使用说明</h3>
          <p className="text-sm leading-6 text-rally-paper/62">
            输入赛事、英雄、情绪或文案需求。按 Enter 发送，Shift + Enter 换行。
          </p>
        </section>
      </div>
    </aside>
  );
}
