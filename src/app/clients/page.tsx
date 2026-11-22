import { ClientService } from "@/features/clients/service";
import { ClientListView } from "@/features/clients/components/client-list-view";
import { ClientDTO } from "@/features/clients/types";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  let clients: ClientDTO[] = [];
  try {
    clients = await ClientService.listClients({ includeArchived: true });
  } catch (error) {
    console.error("Failed to fetch clients:", error);
  }

  return (
    <section className="space-y-6">
      <div className="page-heading">
        <p className="eyebrow">CLIENTS</p>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mt-1">
          Client Directory
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Organize client contacts, companies, billing details, and historical projects.
        </p>
      </div>

      <ClientListView initialClients={clients} />
    </section>
  );
}
