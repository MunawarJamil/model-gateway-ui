import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { isDemoAuthMode } from "@/features/auth";
import { MetricCards } from "./MetricCards";
import { GatewayStatusCard } from "./GatewayStatusCard";
import { KeyUsageTable } from "./KeyUsageTable";
import { useDashboardMetrics } from "./useDashboardMetrics";
import {
  RotateCw,
  Plus,
  AlertCircle,
  Sparkles,
  FileText,
  BriefcaseBusiness,
  Webhook,
  ArrowUpRight,
} from "lucide-react";

const quickLinks = [
  {
    to: "/playground",
    title: "AI Playground",
    description: "Test sync completions & live SSE token streaming",
    icon: Sparkles,
    iconStyle: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    to: "/templates",
    title: "Prompt Templates",
    description: "Manage reusable {{variable}} prompt blueprints",
    icon: FileText,
    iconStyle: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    to: "/jobs",
    title: "Async Jobs Queue",
    description: "Dispatch & monitor background BullMQ workloads",
    icon: BriefcaseBusiness,
    iconStyle: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    to: "/webhooks",
    title: "Webhook Endpoints",
    description: "Configure HMAC-signed event delivery callbacks",
    icon: Webhook,
    iconStyle: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
];

export function DashboardPage() {
  const { summary, keys, health, isLoading, isError, refetch } =
    useDashboardMetrics();

  return (
    <div className="min-h-full bg-muted/30">
      {/* ─── Sticky Console Header Bar ────────────────────────────────────── */}
      <div className="border-b bg-card/90 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                Gateway Overview
              </h1>
              {isDemoAuthMode && (
                <Badge
                  variant="secondary"
                  className="gap-1 border border-primary/15 bg-primary/5 text-[11px] font-medium text-primary"
                >
                  <Sparkles className="h-3 w-3" />
                  Demo Preview
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground text-sm">
              Monitor LLM provider routing, API key quotas, and gateway capabilities.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading}
              className="gap-2 bg-background"
            >
              <RotateCw
                className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </Button>

            <Button size="sm" asChild className="gap-1.5 shadow-xs">
              <Link to="/api-keys">
                <Plus className="h-4 w-4" />
                <span>Create API Key</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* ─── Main Structured Console Canvas ───────────────────────────────── */}
      <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Network or Engine Error Banner (hidden in Demo Mode while backend is offline) */}
        {isError && !isDemoAuthMode && (
          <div className="flex items-center justify-between rounded-xl border border-destructive/25 bg-destructive/10 p-4 text-destructive shadow-xs">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <div className="text-sm">
                <p className="font-semibold">Failed to fetch gateway metrics</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Ensure the backend server is running and reachable.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="shrink-0 bg-background text-xs"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Section 1: KPI Metrics Row */}
        <section aria-label="Key metrics" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Key Metrics
            </h2>
          </div>
          <MetricCards summary={summary} isLoading={isLoading} />
        </section>

        {/* Section 2: Primary Workspace Grid (API Keys + Gateway Infrastructure) */}
        <section aria-label="Operations and infrastructure" className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Operations &amp; Routing
          </h2>
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <KeyUsageTable keys={keys} isLoading={isLoading} />
            </div>
            <div className="xl:col-span-5">
              <GatewayStatusCard health={health} isLoading={isLoading} />
            </div>
          </div>
        </section>

        {/* Section 3: Platform Quick Launch */}
        <section aria-label="Platform modules" className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Platform Modules
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group flex flex-col justify-between rounded-xl border bg-card p-4 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.iconStyle}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </div>
                  <div className="mt-3 space-y-1">
                    <h3 className="text-sm font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
