import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireMarketingPage } from "@/lib/auth";
import { formatTimestamp } from "@/lib/format";
import { listAuditLogs } from "@/lib/services/audit";

export default async function AuditPage() {
  await requireMarketingPage();
  const logs = await listAuditLogs();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Audit log</h1>
        <p className="text-muted-foreground">
          The latest 200 approvals, edits, regenerations and launches.
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-background p-10 text-center">
          <p className="font-medium">Nothing logged yet</p>
          <p className="text-muted-foreground">Actions appear here once someone edits or approves a plan.</p>
        </div>
      ) : (
        <div className="rounded-xl border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Campaign</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>{formatTimestamp(log.createdAt)}</TableCell>
                  <TableCell>{log.userName}</TableCell>
                  <TableCell className="font-medium">{log.action}</TableCell>
                  <TableCell className="min-w-40 whitespace-normal">{log.campaignTitle}</TableCell>
                  <TableCell className="min-w-56 whitespace-normal">{log.details}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
