"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AssetEditor } from "@/components/asset-editor";
import { AssetPreview } from "@/components/asset-preview";
import { CharacterCounter } from "@/components/character-counter";
import { ErrorAlert } from "@/components/error-alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Asset, Campaign } from "@/db/schema";
import { sendJson, type ApiResult } from "@/lib/api-client";
import { getAssetLabel, type AssetContent } from "@/lib/asset-content";
import { getTextFields } from "@/lib/asset-fields";
import type { FieldIssue } from "@/lib/errors";

type AssetCardProps = { asset: Asset; campaign: Campaign };
type PendingAction = "save" | "approve" | "regenerate" | null;

export function AssetCard({ asset, campaign }: AssetCardProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState<PendingAction>(null);
  const [message, setMessage] = useState("");
  const [issues, setIssues] = useState<FieldIssue[]>([]);

  const { content } = asset;
  const assetUrl = `/api/assets/${asset.id}`;
  const approved = asset.status === "approved";
  const locked = campaign.status === "launched";

  async function run(action: PendingAction, request: Promise<ApiResult<unknown>>) {
    setPending(action);
    const result = await request;
    setMessage(result.ok ? "" : result.message);
    setIssues(result.ok ? [] : result.issues);
    // Refresh after errors too: another tab may have changed this asset.
    router.refresh();
    setPending(null);
    return result;
  }

  async function handleSave(newContent: AssetContent) {
    const result = await run("save", sendJson("PUT", assetUrl, newContent));
    if (result.ok) setEditing(false);
  }

  async function handleApprove() {
    const result = await run("approve", sendJson("POST", `${assetUrl}/approve`));
    // Open the editor, so each message appears next to its field.
    if (!result.ok && result.issues.length > 0) setEditing(true);
  }

  function handleCancel() {
    setEditing(false);
    setMessage("");
    setIssues([]);
  }

  return (
    <article className="space-y-4 rounded-xl border bg-background p-4">
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">{getAssetLabel(content)}</h2>
        <Badge variant={approved ? "default" : "secondary"}>{approved ? "Approved" : "Draft"}</Badge>
      </header>

      {message && <ErrorAlert message={message} />}

      {editing ? (
        <AssetEditor
          assetId={asset.id}
          initialContent={content}
          issues={issues}
          saving={pending === "save"}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      ) : (
        <>
          <AssetPreview content={content} campaign={campaign} />
          {content.type === "ad" && <AdCounters content={content} />}
          {!locked && (
            <div className="flex flex-wrap gap-2">
              {!approved && (
                <Button onClick={handleApprove} disabled={pending !== null}>
                  {pending === "approve" ? "Checking..." : "Approve"}
                </Button>
              )}
              <Button variant="outline" onClick={() => setEditing(true)} disabled={pending !== null}>
                Edit
              </Button>
              <Button
                variant="outline"
                onClick={() => run("regenerate", sendJson("POST", `${assetUrl}/regenerate`))}
                disabled={pending !== null}
              >
                {pending === "regenerate" ? "Writing..." : "Regenerate"}
              </Button>
            </div>
          )}
        </>
      )}
    </article>
  );
}

function AdCounters({ content }: { content: Extract<AssetContent, { type: "ad" }> }) {
  const lengths: Record<string, number> = {
    headline: content.headline.length,
    body: content.body.length,
  };
  return (
    <p className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
      {getTextFields(content).map(({ name, label, limit }) => (
        <span key={name}>
          {label} <CharacterCounter length={lengths[name]} limit={limit ?? 0} />
        </span>
      ))}
    </p>
  );
}
