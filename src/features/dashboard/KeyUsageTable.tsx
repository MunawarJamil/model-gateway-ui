import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Key, ArrowUpRight, Plus, Clock, Gauge, Zap } from "lucide-react";
import type { ApiKey } from "@/features/api-keys/types";

interface KeyUsageTableProps {
  keys: ApiKey[];
  isLoading?: boolean;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "Never used";
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Invalid date";
  }
}

export function KeyUsageTable({ keys, isLoading }: KeyUsageTableProps) {
  if (isLoading) {
    return (
      <Card className="border bg-card p-5 shadow-xs ring-0">
        <Skeleton className="mb-2 h-5 w-44" />
        <Skeleton className="mb-5 h-4 w-64" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      </Card>
    );
  }

  const activeKeys = keys.filter((k) => k.isActive);

  return (
    <Card className="gap-0 border bg-card py-0 shadow-xs ring-0">
      <CardHeader className="border-b bg-muted/20 px-5 py-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Key className="h-4 w-4 text-primary" />
              API Keys Quota &amp; Activity
            </CardTitle>
            <CardDescription className="text-xs">
              Active credentials authorized for the completions pipeline.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            asChild
            className="w-fit gap-1 bg-background text-xs"
          >
            <Link to="/api-keys">
              Manage Keys
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-5">
        {activeKeys.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-muted/20 px-4 py-12 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-2xs">
              <Key className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              No active API keys yet
            </h3>
            <p className="mt-1 mb-5 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Generate an API key with custom rate limits and monthly quotas to
              start routing AI completions.
            </p>
            <Button size="sm" asChild className="shadow-xs">
              <Link to="/api-keys">
                <Plus className="mr-1.5 h-4 w-4" />
                Create First Key
              </Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="text-xs font-semibold">Key Name</TableHead>
                  <TableHead className="text-xs font-semibold">Prefix</TableHead>
                  <TableHead className="text-xs font-semibold">Rate Limit</TableHead>
                  <TableHead className="text-xs font-semibold">Monthly Quota</TableHead>
                  <TableHead className="text-xs font-semibold">Status</TableHead>
                  <TableHead className="text-xs font-semibold">Last Used</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeKeys.slice(0, 5).map((key) => (
                  <TableRow key={key.id}>
                    <TableCell className="text-sm font-medium">
                      {key.name}
                    </TableCell>
                    <TableCell>
                      <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
                        {key.prefix}***
                      </code>
                    </TableCell>
                    <TableCell className="text-xs">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <Gauge className="h-3.5 w-3.5 text-primary" />
                        {key.requestsPerMin} req/min
                      </span>
                    </TableCell>
                    <TableCell className="text-xs">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <Zap className="h-3.5 w-3.5 text-amber-500" />
                        {key.monthlyTokenLimit.toLocaleString()} tokens
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={key.isActive ? "default" : "secondary"}
                        className="px-2 py-0 text-[10px]"
                      >
                        {key.isActive ? "Active" : "Revoked"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3" />
                        {formatDate(key.lastUsedAt)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
