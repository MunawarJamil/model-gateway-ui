import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { isDemoAuthMode } from "@/features/auth";
import {
  Server,
  CheckCircle2,
  ArrowDown,
  Radio,
  Layers,
  Sparkles,
  Bot,
  Clock,
  ShieldCheck,
} from "lucide-react";
import type { HealthResponse } from "./types";

interface GatewayStatusCardProps {
  health?: HealthResponse;
  isLoading?: boolean;
}

function formatUptime(seconds?: number): string {
  if (!seconds || seconds <= 0) return isDemoAuthMode ? "Demo Mode" : "Offline";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  parts.push(`${secs}s`);
  return parts.join(" ");
}

export function GatewayStatusCard({ health, isLoading }: GatewayStatusCardProps) {
  if (isLoading) {
    return (
      <Card className="border bg-card p-5 shadow-xs ring-0">
        <Skeleton className="mb-2 h-5 w-44" />
        <Skeleton className="mb-5 h-4 w-64" />
        <div className="space-y-3">
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-16 w-full rounded-lg" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-14 w-full rounded-lg" />
          </div>
        </div>
      </Card>
    );
  }

  const isOnline = health?.status === "ok";

  const statusBadgeVariant = isDemoAuthMode
    ? "secondary"
    : isOnline
      ? "default"
      : "destructive";

  const statusBadgeText = isDemoAuthMode
    ? "Preview Mode"
    : isOnline
      ? "Operational"
      : "Offline";

  return (
    <Card className="gap-0 border bg-card py-0 shadow-xs ring-0">
      <CardHeader className="border-b bg-muted/20 px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Server className="h-4 w-4 text-primary" />
              Infrastructure &amp; Failover
            </CardTitle>
            <CardDescription className="text-xs">
              Multi-provider LLM router and pipeline diagnostics.
            </CardDescription>
          </div>
          <Badge
            variant={statusBadgeVariant}
            className="shrink-0 gap-1.5 px-2.5 py-0.5 text-[11px]"
          >
            <Radio
              className={`h-3 w-3 ${isOnline ? "animate-pulse" : ""}`}
            />
            {statusBadgeText}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-5">
        {/* Failover Routing Chain */}
        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Failover Chain
          </span>

          <div className="space-y-2">
            {/* Primary Provider */}
            <div className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">Google Gemini</span>
                  <Badge
                    variant="outline"
                    className="border-blue-500/30 bg-blue-500/5 px-1.5 py-0 text-[10px] text-blue-600 dark:text-blue-400"
                  >
                    Primary
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Sync completions &amp; SSE streaming
                </p>
              </div>
            </div>

            {/* Flow Connector */}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ArrowDown className="h-3 w-3 text-primary/70" />
              <span>Auto-failover on rate limit or timeout</span>
            </div>

            {/* Fallback Provider */}
            <div className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Bot className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">Groq LPU</span>
                  <Badge
                    variant="outline"
                    className="border-amber-500/30 bg-amber-500/5 px-1.5 py-0 text-[10px] text-amber-600 dark:text-amber-400"
                  >
                    Fallback
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Ultra-low latency backup inference
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Runtime Capabilities 2x2 Grid */}
        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Runtime Capabilities
          </span>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border bg-background p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>System Uptime</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-foreground">
                {formatUptime(health?.uptime)}
              </p>
            </div>

            <div className="rounded-lg border bg-background p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                <span>Streaming</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-foreground">
                SSE Enabled
              </p>
            </div>

            <div className="rounded-lg border bg-background p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Layers className="h-3 w-3 text-emerald-500" />
                <span>Async Queue</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-foreground">
                BullMQ + Redis
              </p>
            </div>

            <div className="rounded-lg border bg-background p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <ShieldCheck className="h-3 w-3 text-emerald-500" />
                <span>Webhooks</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-foreground">
                HMAC-Signed
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
