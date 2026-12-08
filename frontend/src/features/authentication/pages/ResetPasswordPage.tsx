import { type FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { notify } from "@/components/common/AppNotification";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";

import { AuthErrorAlert } from "../components/AuthErrorAlert";
import { formatResetPasswordError } from "../utils/authErrors";

const MIN_PASSWORD_LENGTH = 8;
const MISSING_TOKEN_MESSAGE =
  "Missing reset token. Please request a new password reset link.";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = (searchParams.get("token") ?? "").trim();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(
    token ? null : MISSING_TOKEN_MESSAGE,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!token) {
      setErrorMessage(MISSING_TOKEN_MESSAGE);
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiClient.post<{ message?: string }>(
        API_ENDPOINTS.auth.resetPassword,
        {
          token,
          new_password: password,
        },
      );
      notify.success(
        response.data?.message ||
          "Password has been reset successfully. Please sign in.",
      );
      navigate("/login", { replace: true });
    } catch (error) {
      setErrorMessage(formatResetPasswordError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      mode="reset-password"
      headline="Set a new password and get back on track."
      subheadline="Choose a fresh password for your account, then sign back in to continue managing your tasks."
    >
      {errorMessage && <AuthErrorAlert message={errorMessage} />}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="reset-password">New password</Label>
          <Input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSubmitting || !token}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reset-confirm-password">Confirm new password</Label>
          <Input
            id="reset-confirm-password"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={isSubmitting || !token}
            required
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || !token}
        >
          {isSubmitting ? "Resetting password..." : "Reset password"}
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
        <Link to="/forgot-password" className="hover:text-foreground">
          Request new link
        </Link>
      </div>
    </AuthLayout>
  );
}
