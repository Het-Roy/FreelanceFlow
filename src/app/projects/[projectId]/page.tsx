import { notFound } from "next/navigation";
import { ProjectService } from "@/features/projects/service";
import { TaskService } from "@/features/tasks/service";
import { DeliverableService } from "@/features/deliverables/service";
import { PaymentService } from "@/features/payments/service";
import { ClientService } from "@/features/clients/service";
import { ProjectDetailView } from "@/features/projects/components/project-detail-view";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  let project = null;
  let tasks = [];
  let deliverables = [];
  let payments = [];
  let clients = [];

  try {
    project = await ProjectService.getProjectById(projectId);
    if (!project) {
      notFound();
    }

    [tasks, deliverables, payments, clients] = await Promise.all([
      TaskService.listTasks({ projectId }),
      DeliverableService.listDeliverables({ projectId }),
      PaymentService.listPayments({ projectId }),
      ClientService.listClients({ includeArchived: false }),
    ]);
  } catch (error) {
    console.error("Error fetching project detail page:", error);
    notFound();
  }

  return (
    <section className="space-y-6">
      <ProjectDetailView
        project={project}
        tasks={tasks}
        deliverables={deliverables}
        payments={payments}
        clients={clients}
      />
    </section>
  );
}
