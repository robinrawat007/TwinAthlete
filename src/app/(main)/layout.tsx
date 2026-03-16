import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="fixed inset-0 flex bg-[#0A0F1A] selection:bg-brand/20 selection:text-brand overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 lg:pl-16 min-w-0">
        <TopNav />
        <main className="flex-1 overflow-hidden p-4">
          {children}
        </main>
        <MobileBottomNav />
      </div>
    </div>
  );
}

