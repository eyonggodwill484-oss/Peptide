import { requireUser } from "@/lib/auth";
import { Sidebar, SidebarProvider, MobileSidebarTrigger } from "@/components/features/layout/sidebar";
import { PageTransition } from "@/components/features/layout/page-transition";
import { MotionProvider } from "@/components/features/layout/motion-provider";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <MotionProvider>
      <SidebarProvider>
        <div className="min-h-screen">
          <Sidebar />
          <div className="flex min-h-screen flex-col lg:pl-60">
            <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
              <MobileSidebarTrigger />
              <span className="truncate text-sm text-muted-foreground">{user.email}</span>
            </header>
            <main className="flex-1 p-4 sm:p-6">
              <PageTransition>{children}</PageTransition>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </MotionProvider>
  );
}
