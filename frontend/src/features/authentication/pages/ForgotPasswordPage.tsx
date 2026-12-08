import { type FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MailCheck } from "lucide-react";

import { notify } from "@/components/common/AppNotification";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";

import { AuthErrorAlert } from "../components/AuthErrorAlert";
import { formatForgotPasswordError } from "../utils/authErrors";

const DEFAULT_RESET_NOTICE =
  "If an account with that email exists, a reset link has been sent.";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiClient.post<{ message?: string }>(
        API_ENDPOINTS.auth.forgotPassword,
        { email: trimmedEmail },
      );
      setSubmittedEmail(trimmedEmail);
      notify.success(response.data?.message || DEFAULT_RESET_NOTICE);
    } catch (error) {
      setErrorMessage(formatForgotPasswordError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      mode="forgot-password"
      headline="Forgot your password? We can help you recover it."
      subheadline="Enter your account email and we will send a reset link valid for 30 minutes."
    >
      {errorMessage && <AuthErrorAlert message={errorMessage} />}

      {submittedEmail ? (
        <div className="space-y-4 rounded-lg border border-border/70 bg-muted/40 p-4 text-sm">
          <div className="flex items-start gap-3">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="space-y-1">
              <p className="font-medium text-foreground">Check your inbox</p>
              <p className="text-muted-foreground">
                If an active account exists for{" "}
                <span className="font-medium text-foreground">
                  {submittedEmail}
                </span>
                , we sent a password reset link valid for 30 minutes.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => {
              setSubmittedEmail(null);
              setErrorMessage(null);
            }}
          >
            Try another email
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="forgot-email">Email</Label>
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Sending reset link..." : "Send reset link"}
          </Button>
        </form>
      )}

      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
