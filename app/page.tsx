import { AppHeader } from "@/components/app-header";
import { ChatWindow } from "@/components/chat-window";

export default function Home() {
  const pageBackground = "/official-home-1.jpg";

  return (
    <main className="page-root min-h-screen bg-graphite-950 text-rally-paper">
      <div className="page-background fixed inset-0 -z-20">
        <div
          className="page-background-full"
          style={{ backgroundImage: `url(${pageBackground})` }}
        />
      </div>
      <div
        className="edge-fill edge-fill-left fixed inset-y-0 left-0 z-0 hidden xl:block"
        style={{ backgroundImage: `url(${pageBackground})` }}
      />
      <div
        className="edge-fill edge-fill-right fixed inset-y-0 right-0 z-0 hidden xl:block"
        style={{ backgroundImage: `url(${pageBackground})` }}
      />
      <div className="page-background-overlay fixed inset-0 z-0" />
      <div
        className="side-art side-art-left fixed inset-y-0 left-0 -z-10 hidden lg:block"
        style={{ backgroundImage: `url(${pageBackground})` }}
      />
      <div
        className="side-art side-art-right fixed inset-y-0 right-0 -z-10 hidden lg:block"
        style={{ backgroundImage: `url(${pageBackground})` }}
      />

      <div className="page-frame w-full px-5 py-5 sm:px-7 sm:py-6 lg:px-10 lg:py-8">
        <div className="page-shell relative z-10 mx-auto flex min-h-[calc(100vh-2.5rem)] w-full max-w-7xl flex-col overflow-hidden rounded-[24px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="page-atmosphere absolute inset-0" />
          <div className="page-grid absolute inset-0" />

          <div className="relative z-10 flex min-h-[calc(100vh-2rem)] flex-col">
            <AppHeader />

            <section className="grid flex-1 gap-4 pb-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-5">
              <ChatWindow />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
