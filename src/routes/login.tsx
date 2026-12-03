import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/auth-pages";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: pageMeta("Sign in", "Sign in to your BuildPilot construction workspace.") }),
  component: LoginPage,
});