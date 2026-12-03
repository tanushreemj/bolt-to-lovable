import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/components/password-pages";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: pageMeta("Reset password", "Request a secure password reset for your BuildPilot account.") }),
  component: ForgotPasswordPage,
});