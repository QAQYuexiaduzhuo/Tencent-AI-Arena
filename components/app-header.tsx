export function AppHeader() {
  return (
    <header className="flex flex-col gap-3 border-b border-white/10 py-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-normal text-rally-paper sm:text-3xl">
            王者荣耀电竞
          </h1>
          <span className="rounded-md border border-rally-gold/38 bg-rally-gold/12 px-3 py-1 text-xs font-semibold text-rally-gold">
            基于腾讯元器构建
          </span>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-rally-paper/68 sm:text-base">
          懂赛事、懂情绪、懂表达的对话式智能体
        </p>
      </div>

      <div className="flex items-center gap-2 text-xs text-rally-paper/58">
        <span className="h-2 w-2 rounded-full bg-rally-mint shadow-[0_0_18px_rgba(70,199,165,0.75)]" />
        <span>实时对话已就绪</span>
      </div>
    </header>
  );
}
