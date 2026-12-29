import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-10 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">This page or campaign does not exist.</p>
      <Link href="/campaigns" className={buttonVariants()}>
        Go to campaigns
      </Link>
    </main>
  );
}
