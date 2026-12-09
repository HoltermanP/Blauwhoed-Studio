import { ProjectWorkspace } from "@/components/studio/ProjectWorkspace";

export const metadata = { title: "Project — Blauwhoed Studio" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProjectWorkspace projectId={id} />;
}
