import { TaskService } from "@/features/tasks/service";
import { ProjectService } from "@/features/projects/service";
import { TaskListView } from "@/features/tasks/components/task-list-view";
import { TaskDTO } from "@/features/tasks/types";
import { ProjectDTO } from "@/features/projects/types";

export const dynamic = "force-dynamic";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const { projectId } = await searchParams;

  let tasks: TaskDTO[] = [];
  let projects: ProjectDTO[] = [];

  try {
    [tasks, projects] = await Promise.all([
      TaskService.listTasks({ projectId }),
      ProjectService.listProjects({ includeArchived: false }),
    ]);
  } catch (error) {
    console.error("Failed to load tasks page:", error);
  }

  return (
    <section className="space-y-6">
      <div className="page-heading">
        <p className="eyebrow">WORKFLOW</p>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mt-1">
          Tasks & Milestones
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Organize daily deliverables, milestone achievements, and Kanban workflow stages.
        </p>
      </div>

      <TaskListView
        initialTasks={tasks}
        projects={projects}
        initialProjectId={projectId}
      />
    </section>
  );
}
