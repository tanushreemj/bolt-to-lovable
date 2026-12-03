import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ResourcePage } from "@/components/resource-page";
import { materialsResource } from "@/lib/resource-definitions";
import { pageMeta } from "@/lib/metadata";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/materials")({
  head: () => ({ meta: pageMeta("Materials and procurement", "Track material stock, purchases, and suppliers for active projects.") }),
  component: () => <ProtectedScreen role="contractor"><><ResourcePage resource={materialsResource} /><div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold"><Link to="/purchases" className="text-primary hover:underline">Purchase records →</Link><Link to="/suppliers" className="text-primary hover:underline">Supplier directory →</Link></div></></ProtectedScreen>,
});