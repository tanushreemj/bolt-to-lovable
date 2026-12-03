import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ResourcePage } from "@/components/resource-page";
import { workforceResource } from "@/lib/resource-definitions";
import { pageMeta } from "@/lib/metadata";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/workforce")({
  head: () => ({ meta: pageMeta("Workforce", "Manage worker contacts, job roles, daily rates, and project assignments.") }),
  component: () => <ProtectedScreen role="contractor"><><ResourcePage resource={workforceResource} /><div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold"><Link to="/attendance" className="text-primary hover:underline">Attendance records →</Link><Link to="/wage-payments" className="text-primary hover:underline">Worker payments →</Link></div></></ProtectedScreen>,
});