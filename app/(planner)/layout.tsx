import { AppHeader } from "@/components/app-header";
import { requireMarketingPage } from "@/lib/auth";

export default async function PlannerLayout({ children }: { children: React.ReactNode }) {
  const user = await requireMarketingPage();

  return (
    <>
      <AppHeader userName={user.name} />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">{children}</main>
    </>
  );
}
