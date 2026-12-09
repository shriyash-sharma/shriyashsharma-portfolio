import type { Metadata } from "next";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { PublicProjectList } from "@/components/content/public-project-list";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { AiLabPromo } from "@/features/ai-lab-learn";
import { hasBackendUrl } from "@/lib/api/backend-url";
import { getProjects } from "@/lib/services/project-service";

export const metadata: Metadata = pageMetadata("projects");
export const revalidate = 300;

export default async function ProjectsPage() {
  const projects = await getProjects();
  const backendConfigured = hasBackendUrl();

  return (
    <>
      <JsonLdScript
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects" },
          ]),
          itemListJsonLd({
            name: "Projects by Shriyash Sharma",
            path: "/projects",
            items: projects.map((project) => ({
              name: project.title,
              path: `/projects/${project.slug}`,
            })),
          }),
        ]}
      />
      <PageShell>
        <Section>
          <PublicProjectList
            projects={projects}
            backendConfigured={backendConfigured}
          />
          <AiLabPromo className="mt-12" />
        </Section>
      </PageShell>
    </>
  );
}
