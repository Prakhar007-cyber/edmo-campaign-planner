import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";

export function AppHeader({ userName }: { userName: string }) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/campaigns" className="font-semibold">
          Campaign Planner
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/campaigns" className="hover:underline">
            Campaigns
          </Link>
          <Link href="/audit" className="hover:underline">
            Audit log
          </Link>
          <span className="hidden text-muted-foreground sm:inline">{userName}</span>
          <LogoutButton />
        </nav>
      </div>
    </header>
  );
}
