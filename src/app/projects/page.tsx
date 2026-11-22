import { ProjectService } from "@/features/projects/service";
import { ClientService } from "@/features/clients/service";
import { ProjectListView } from "@/features/projects/components/project-list-view";
import { ProjectDTO } from "@/features/projects/types";
import { ClientDTO } from "@/features/clients/types";

export const dynamic = "force-dynamic";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ clientId?: string }>;
}) {
  const { clientId } = await searchParams;

  let projects: ProjectDTO[] = [];
  let clients: ClientDTO[] = [];

  try {
    [projects, clients] = await Promise.all([
      ProjectService.listProjects({ includeArchived: true }),
      ClientService.listClients({ includeArchived: false }),
    ]);
  } catch (error) {
    console.error("Failed to load projects page:", error);
  }

  return (
    <section className="space-y-6">
      <div className="page-heading">
        <p className="eyebrow">PROJECTS</p>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mt-1">
          Projects Management
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Track project milestones, completion rates, budgets, and outstanding balances.
        </p>
      </div>

      <ProjectListView
        initialProjects={projects}
        clients={clients}
        initialClientId={clientId}
      />
    </section>
  );
}
