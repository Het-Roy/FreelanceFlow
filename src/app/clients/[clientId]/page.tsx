import { notFound } from "next/navigation";
import { ClientService } from "@/features/clients/service";
import { ProjectService } from "@/features/projects/service";
import { ClientDetailView } from "@/features/clients/components/client-detail-view";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;

  let client = null;
  let projects = [];

  try {
    client = await ClientService.getClientById(clientId);
    if (!client) {
      notFound();
    }
    projects = await ProjectService.listProjects({
      clientId,
      includeArchived: true,
    });
  } catch (error) {
    console.error("Error fetching client details:", error);
    notFound();
  }

  return (
    <section className="space-y-6">
      <ClientDetailView client={client} projects={projects} />
    </section>
  );
}
