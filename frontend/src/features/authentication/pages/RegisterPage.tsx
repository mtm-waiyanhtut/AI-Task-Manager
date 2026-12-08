import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, LockKeyhole, Mail, User } from "lucide-react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { notify } from "@/components/common/AppNotification";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/store/authStore";
import { APP_CONFIG } from "@/utils/constants";
import { AuthErrorAlert } from "../components/AuthErrorAlert";
import { formatRegisterError } from "../utils/authErrors";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await register({
        email: email.trim(),
        password,
        username: username.trim() || undefined,
        full_name: fullName.trim() || undefined,
      });
      notify.success("Welcome! Your account is ready.");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setErrorMessage(formatRegisterError(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      mode="register"
      headline="Create your space and start moving."
      subheadline={APP_CONFIG.subtitle}
    >
      <Card className="glass-panel rounded-3xl p-7 sm:p-8">
        <CardHeader className="space-y-2 px-0 pt-0 pb-6">
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Create account
          </CardTitle>
          <CardDescription className="text-sm">
            Set up your profile to start managing tasks.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-5 px-0">
            <AuthErrorAlert message={errorMessage} />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="register-full-name">Full name</Label>
                <Input
                  id="register-full-name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Doe"
                  className="h-10 rounded-xl"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-username">Username</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="register-username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="janedoe"
                    className="h-10 rounded-xl pl-10"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-email">Email address</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="h-10 rounded-xl pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-password">Password</Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="register-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  className="h-10 rounded-xl pl-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4 px-0 pt-7 pb-7">
            <Button
              type="submit"
              className="h-10 w-full gap-2 rounded-xl"
              disabled={isSubmitting}
            >
              <span>
                {isSubmitting ? "Creating account..." : "Create account"}
              </span>
              {!isSubmitting && <ArrowRight className="h-4 w-4" />}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </AuthLayout>
  );
}
