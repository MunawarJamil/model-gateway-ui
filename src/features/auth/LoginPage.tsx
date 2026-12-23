import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Sparkles, ArrowRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi, DEMO_CREDENTIALS, isDemoAuthMode } from "./auth.api";
import { loginSchema, type LoginInput } from "./schemas";
import { useAuthStore } from "@/store";
import { SubmitButton } from "@/components";
import { getApiErrorMessage } from "@/lib";

// ─── Component ────────────────────────────────────────────────────────────────
// react-hook-form keeps inputs uncontrolled, so keystrokes don't re-render the
// whole form — better perf/scalability than a controlled / useActionState setup.
export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isDemoSigningIn, setIsDemoSigningIn] = useState(false);

  const from =
    typeof location.state === "object" &&
    location.state !== null &&
    "from" in location.state &&
    typeof location.state.from === "object" &&
    location.state.from !== null &&
    "pathname" in location.state.from &&
    typeof location.state.from.pathname === "string"
      ? location.state.from.pathname
      : "/dashboard";

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const data = await authApi.login(values.email, values.password);
      setAuth(data.user, data.accessToken);
      toast.success(
        isDemoAuthMode ? "Signed in (Demo Mode)" : "Signed in successfully",
      );
      navigate(from, { replace: true });
    } catch (err) {
      const message = getApiErrorMessage(err, "Invalid email or password");
      // Surface the real server message via toast + an inline root error.
      setError("root", { message });
      toast.error(message);
    }
  });

  const handleFillDemoCredentials = () => {
    clearErrors();
    setValue("email", DEMO_CREDENTIALS.email, { shouldValidate: true });
    setValue("password", DEMO_CREDENTIALS.password, { shouldValidate: true });
  };

  const handleInstantDemoLogin = async () => {
    setIsDemoSigningIn(true);
    try {
      const data = await authApi.login(
        DEMO_CREDENTIALS.email,
        DEMO_CREDENTIALS.password,
      );
      setAuth(data.user, data.accessToken);
      toast.success("Signed in with demo account");
      navigate(from, { replace: true });
    } catch (err) {
      const message = getApiErrorMessage(err, "Could not start demo session");
      setError("root", { message });
      toast.error(message);
    } finally {
      setIsDemoSigningIn(false);
    }
  };

  const isBusy = isSubmitting || isDemoSigningIn;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-2xl">Sign in</CardTitle>
            {isDemoAuthMode && (
              <Badge variant="secondary" className="gap-1 text-[11px] font-medium">
                <Sparkles className="h-3 w-3 text-primary" />
                Demo Mode
              </Badge>
            )}
          </div>
          <CardDescription>
            {isDemoAuthMode
              ? "Backend is offline — explore the platform using demo login"
              : "Enter your credentials to access your account"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {isDemoAuthMode && (
            <div className="space-y-2.5 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs">
              <p className="text-muted-foreground leading-relaxed">
                Use the dummy credentials below (or any valid email &amp; password)
                to preview all platform features locally.
              </p>

              <div className="space-y-1 rounded-md border border-border/60 bg-background/80 px-2.5 py-2 font-mono text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Email:</span>
                  <span className="truncate font-medium text-foreground">
                    {DEMO_CREDENTIALS.email}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Password:</span>
                  <span className="font-medium text-foreground">
                    {DEMO_CREDENTIALS.password}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={handleFillDemoCredentials}
                  className="h-8 text-xs"
                >
                  Fill Credentials
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isBusy}
                  onClick={handleInstantDemoLogin}
                  className="h-8 gap-1 text-xs"
                >
                  <span>{isDemoSigningIn ? "Entering..." : "Quick Login"}</span>
                  {!isDemoSigningIn && <ArrowRight className="h-3 w-3" />}
                </Button>
              </div>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {/* Root error */}
            {errors.root && (
              <div
                role="alert"
                className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {errors.root.message}
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                {...register("email")}
              />
              {errors.email && (
                <p id="email-error" role="alert" className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? "password-error" : undefined}
                {...register("password")}
              />
              {errors.password && (
                <p id="password-error" role="alert" className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            <SubmitButton className="w-full" isLoading={isSubmitting} disabled={isBusy}>
              Sign in
            </SubmitButton>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-primary underline-offset-4 hover:underline"
            >
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
