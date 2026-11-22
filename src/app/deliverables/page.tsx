import { DeliverableService } from "@/features/deliverables/service";
import { ProjectService } from "@/features/projects/service";
import { DeliverableListView } from "@/features/deliverables/components/deliverable-list-view";
import { DeliverableDTO } from "@/features/deliverables/types";
import { ProjectDTO } from "@/features/projects/types";

export const dynamic = "force-dynamic";

export default async function DeliverablesPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const { projectId } = await searchParams;

  let deliverables: DeliverableDTO[] = [];
  let projects: ProjectDTO[] = [];

  try {
    [deliverables, projects] = await Promise.all([
      DeliverableService.listDeliverables({ projectId }),
      ProjectService.listProjects({ includeArchived: false }),
    ]);
  } catch (error) {
    console.error("Failed to load deliverables page:", error);
  }

  return (
    <section className="space-y-6">
      <div className="page-heading">
        <p className="eyebrow">HANDOFFS</p>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mt-1">
          Deliverables & Submissions
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Manage client proofs, code artifacts, URLs, approval cycles, and revision logs.
        </p>
      </div>

      <DeliverableListView
        initialDeliverables={deliverables}
        projects={projects}
        initialProjectId={projectId}
      />
    </section>
  );
}
