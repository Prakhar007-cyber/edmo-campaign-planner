import { Lock } from "lucide-react";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { getCurrentUser } from "@/lib/auth";

export default async function NoAccessPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-4 text-center">
      <Lock className="size-10 text-muted-foreground" aria-hidden />
      <h1 className="text-2xl font-semibold">You do not have access</h1>
      <p className="text-muted-foreground">
        You are logged in as {user.name}. The campaign planner is only for Marketing users. To use
        it, log out and use a Marketing login.
      </p>
      <LogoutButton />
    </main>
  );
}
