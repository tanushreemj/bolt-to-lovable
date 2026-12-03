import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ResourcePage } from "@/components/resource-page";
import { attendanceResource } from "@/lib/resource-definitions";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/attendance")({
  head: () => ({ meta: pageMeta("Attendance", "Track daily worker attendance by project and date.") }),
  component: () => <ProtectedScreen role="contractor"><ResourcePage resource={attendanceResource} /></ProtectedScreen>,
});