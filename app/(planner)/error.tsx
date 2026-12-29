"use client";

import { Button } from "@/components/ui/button";

export default function PlannerError({ retry }: { retry: () => void }) {
  return (
    <div className="space-y-4 rounded-xl border bg-background p-10 text-center">
      <h1 className="text-xl font-semibold">This page could not be loaded</h1>
      <p className="text-muted-foreground">Your saved work is safe. Please try again.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </div>
  );
}
