import { desc, eq } from "drizzle-orm";
import { db, type Transaction } from "@/db";
import { auditLogs, campaigns, users } from "@/db/schema";

type AuditEntry = {
  userId: string;
  campaignId: string;
  action: string;
  details: string;
};

// Takes a transaction, so the log entry is saved only if the change is saved.
export async function writeAudit(tx: Transaction, entry: AuditEntry) {
  await tx.insert(auditLogs).values(entry);
}

export async function listAuditLogs() {
  return db
    .select({
      id: auditLogs.id,
      createdAt: auditLogs.createdAt,
      action: auditLogs.action,
      details: auditLogs.details,
      userName: users.name,
      campaignTitle: campaigns.title,
    })
    .from(auditLogs)
    .innerJoin(users, eq(auditLogs.userId, users.id))
    .innerJoin(campaigns, eq(auditLogs.campaignId, campaigns.id))
    .orderBy(desc(auditLogs.createdAt))
    .limit(200);
}
