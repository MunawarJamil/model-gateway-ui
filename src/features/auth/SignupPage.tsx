import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link } from "react-router-dom";
import { isAxiosError } from "axios";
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
import { signupSchema, type SignupInput } from "./schemas";
import { useAuthStore } from "@/store";
import { SubmitButton } from "@/components";
import { getApiErrorMessage } from "@/lib";

// ─── Component ────────────────────────────────────────────────────────────────
// Uncontrolled react-hook-form — only re-validates the touched field, so the
// form stays cheap as it grows.
export function SignupPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  // When register succeeds but the follow-up login fails, the account already
  // exists — retrying register would 409. Surface a recovery path to /login
  // instead of a generic root error.
  const [accountCreated, setAccountCreated] = useState(false);
  const [isDemoSigningUp, setIsDemoSigningUp] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  // Decision: `accountCreated` pins the form to "login-only" so retries don't
  // re-run register against an account that already exists. That's only correct
  // for the SAME email — if the user edits the email to register a DIFFERENT
  // account, reset back to register mode (see the email field's onChange below)
  // so they aren't stuck signing in.
  const emailField = register("email");

  const onSubmit = handleSubmit(async (values) => {
    // ─── Phase 1: register ────────────────────────────────────────────────
    // Register only creates the user — it returns no token. Skip it on a
    // post-register retry (`accountCreated`); the account already exists, so
    // re-running register would 409. Go straight to login instead.
    if (!accountCreated) {
      try {
        await authApi.register(values.name, values.email, values.password);
      } catch (err) {
        const message = getApiErrorMessage(err, "Could not create your account");

        // 409 Conflict == email already registered
        if (isAxiosError(err) && err.response?.status === 409) {
          setError("email", { message });
        } else {
          setError("root", { message });
        }

        toast.error(message);
        return;
      }
    }

    // ─── Phase 2: login ───────────────────────────────────────────────────
    // The account now exists; sign in to establish a session. If this fails,
    // do NOT re-run register on retry — keep the user here and point them at
    // the login page. The inline recovery block (role="alert") is the durable
    // surface here, so we deliberately skip the toast to avoid duplicating it.
    try {
      const { user, accessToken } = await authApi.login(
        values.email,
        values.password,
      );
      setAuth(user, accessToken);
      toast.success(
        isDemoAuthMode
          ? "Demo account created — welcome!"
          : "Account created successfully",
      );
      navigate("/dashboard");
    } catch {
      setAccountCreated(true);
    }
  });

  const handleFillDemoDetails = () => {
    clearErrors();
    setAccountCreated(false);
    setValue("name", DEMO_CREDENTIALS.name, { shouldValidate: true });
    setValue("email", DEMO_CREDENTIALS.email, { shouldValidate: true });
    setValue("password", DEMO_CREDENTIALS.password, { shouldValidate: true });
  };

  const handleInstantDemoSignup = async () => {
    setIsDemoSigningUp(true);
    try {
      await authApi.register(
        DEMO_CREDENTIALS.name,
        DEMO_CREDENTIALS.email,
        DEMO_CREDENTIALS.password,
      );
      const { user, accessToken } = await authApi.login(
        DEMO_CREDENTIALS.email,
        DEMO_CREDENTIALS.password,
      );
      setAuth(user, accessToken);
      toast.success("Signed in with demo account");
      navigate("/dashboard");
    } catch (err) {
      const message = getApiErrorMessage(err, "Could not start demo session");
      setError("root", { message });
      toast.error(message);
    } finally {
      setIsDemoSigningUp(false);
    }
  };

  const isBusy = isSubmitting || isDemoSigningUp;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-2xl">Create account</CardTitle>
            {isDemoAuthMode && (
              <Badge variant="secondary" className="gap-1 text-[11px] font-medium">
                <Sparkles className="h-3 w-3 text-primary" />
                Demo Mode
              </Badge>
            )}
          </div>
          <CardDescription>
            {isDemoAuthMode
              ? "Backend is offline — create a local preview account with no restrictions"
              : "Enter your details to get started"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {isDemoAuthMode && (
            <div className="space-y-2.5 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs">
              <p className="text-muted-foreground leading-relaxed">
                Register locally with any details or use the dummy credentials
                below to explore the full platform.
              </p>

              <div className="space-y-1 rounded-md border border-border/60 bg-background/80 px-2.5 py-2 font-mono text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Name:</span>
                  <span className="truncate font-medium text-foreground">
                    {DEMO_CREDENTIALS.name}
                  </span>
                </div>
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
                  onClick={handleFillDemoDetails}
                  className="h-8 text-xs"
                >
                  Fill Details
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isBusy}
                  onClick={handleInstantDemoSignup}
                  className="h-8 gap-1 text-xs"
                >
                  <span>{isDemoSigningUp ? "Creating..." : "Quick Signup"}</span>
                  {!isDemoSigningUp && <ArrowRight className="h-3 w-3" />}
                </Button>
              </div>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {/* Account-created recovery message (register ok, login failed) */}
            {accountCreated && (
              <div
                role="alert"
                className="rounded-md bg-muted px-3 py-2 text-sm text-foreground"
              >
                Your account was created, but we couldn't sign you in
                automatically.{" "}
                <Link
                  to="/login"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Sign in
                </Link>{" "}
                to continue.
              </div>
            )}

            {/* Root error */}
            {errors.root && (
              <div
                role="alert"
                className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {errors.root.message}
              </div>
            )}

            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                autoComplete="name"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
                {...register("name")}
              />
              {errors.name && (
                <p id="name-error" role="alert" className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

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
                {...emailField}
                onChange={(e) => {
                  // New email == a different account; allow register again.
                  setAccountCreated(false);
                  return emailField.onChange(e);
                }}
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
                autoComplete="new-password"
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
              {accountCreated ? "Sign in" : "Create account"}
            </SubmitButton>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
