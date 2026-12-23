import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { isDemoAuthMode } from "@/features/auth";
import { Activity, Key, Zap, Cpu } from "lucide-react";
import type { DashboardSummary } from "./types";

interface MetricCardsProps {
  summary: DashboardSummary;
  isLoading?: boolean;
}

export function MetricCards({ summary, isLoading }: MetricCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={idx} className="border shadow-xs py-5">
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-8 rounded-lg" />
              </div>
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-3.5 w-36" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Format large numbers cleanly (e.g., 100,000 -> 100k or formatted string)
  const formatTokens = (tokens: number): string => {
    if (tokens >= 1_000_000) {
      return `${(tokens / 1_000_000).toFixed(1)}M`;
    }
    if (tokens >= 1_000) {
      return `${(tokens / 1_000).toFixed(0)}k`;
    }
    return tokens.toLocaleString();
  };

  const dominantProvider =
    summary.providerDistribution.gemini >= summary.providerDistribution.groq
      ? "Google Gemini"
      : "Groq LPU";

  const statusLabel = isDemoAuthMode
    ? "Preview Mode"
    : summary.health.isOnline
      ? "Operational"
      : "Offline";

  const statusSubtext = isDemoAuthMode
    ? "Local demo environment active"
    : summary.health.isOnline
      ? "All completions healthy"
      : "Gateway unreachable";

  const statusDotClass = isDemoAuthMode
    ? "bg-blue-500"
    : summary.health.isOnline
      ? "bg-emerald-500 animate-pulse"
      : "bg-rose-500";

  const statusIconBg = isDemoAuthMode
    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
    : summary.health.isOnline
      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
      : "bg-rose-500/10 text-rose-600 dark:text-rose-400";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* 1. Gateway Engine Status */}
      <Card className="border bg-card py-5 shadow-xs ring-0">
        <CardContent className="flex h-full flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Gateway Engine
            </span>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${statusIconBg}`}
            >
              <Activity className="h-4 w-4" />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 shrink-0 rounded-full ${statusDotClass}`} />
              <span className="truncate text-xl font-semibold tracking-tight">
                {statusLabel}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{statusSubtext}</p>
          </div>
        </CardContent>
      </Card>

      {/* 2. Active API Keys */}
      <Card className="border bg-card py-5 shadow-xs ring-0">
        <CardContent className="flex h-full flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Active API Keys
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Key className="h-4 w-4" />
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-2xl font-semibold tracking-tight tabular-nums">
              {summary.activeKeys}
              <span className="text-sm font-normal text-muted-foreground">
                {" "}
                / {summary.totalKeys}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Authorized for gateway requests
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 3. Total Monthly Token Quota */}
      <Card className="border bg-card py-5 shadow-xs ring-0">
        <CardContent className="flex h-full flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Monthly Token Quota
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Zap className="h-4 w-4" />
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-2xl font-semibold tracking-tight tabular-nums">
              {formatTokens(summary.totalMonthlyTokenQuota)}
            </div>
            <p className="text-xs text-muted-foreground">
              Combined allowance across keys
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 4. Default Provider */}
      <Card className="border bg-card py-5 shadow-xs ring-0">
        <CardContent className="flex h-full flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Primary Routing
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <Cpu className="h-4 w-4" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="truncate text-xl font-semibold tracking-tight">
              {dominantProvider}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                Gemini: {summary.providerDistribution.gemini}
              </Badge>
              <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                Groq: {summary.providerDistribution.groq}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
