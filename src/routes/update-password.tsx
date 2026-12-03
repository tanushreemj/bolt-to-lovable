import { createFileRoute } from "@tanstack/react-router";
import { UpdatePasswordPage } from "@/components/password-pages";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/update-password")({
  head: () => ({ meta: pageMeta("Choose a new password", "Set a new password for your BuildPilot account.") }),
  component: UpdatePasswordPage,
});