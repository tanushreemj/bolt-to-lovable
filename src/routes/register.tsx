import { createFileRoute } from "@tanstack/react-router";
import { RegisterPage } from "@/components/auth-pages";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: pageMeta("Create an account", "Create a contractor or client account for BuildPilot.") }),
  component: RegisterPage,
});