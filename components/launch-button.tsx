"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorAlert } from "@/components/error-alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { sendJson } from "@/lib/api-client";

type LaunchButtonProps = { campaignId: string; summary: string; disabled: boolean };

export function LaunchButton({ campaignId, summary, disabled }: LaunchButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  async function handleLaunch() {
    setLaunching(true);
    const result = await sendJson("POST", `/api/campaigns/${campaignId}/launch`);
    setErrors(result.ok ? [] : [result.message, ...result.issues.map(({ message }) => message)]);
    setOpen(false);
    setLaunching(false);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {errors.length > 0 && <ErrorAlert message={errors.join(" ")} />}
      <Button size="lg" disabled={disabled} onClick={() => setOpen(true)}>
        Launch campaign
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Launch this campaign?</AlertDialogTitle>
            <AlertDialogDescription>
              {summary} This cannot be undone. The launch is simulated, so no real ads are bought.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={launching}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleLaunch} disabled={launching}>
              {launching ? "Launching..." : "Launch"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
