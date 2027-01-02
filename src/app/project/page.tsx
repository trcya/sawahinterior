import type { Metadata } from "next";
import Link from "next/link";
import { ProjectShowcase } from "@/components/ProjectShowcase";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { ProjectItem } from "@/data/projects";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Project — Sawah Interior | Bali",
  description:
    "Portfolio proyek custom furniture, aksesoris interior, dan lampu hias Sawah Interior untuk villa, kafe, hotel, dan hunian pribadi di Bali.",
};

export default async function ProjectPage() {
  let initialProjects: ProjectItem[] | undefined;
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: true });
      if (!error && data && data.length > 0) {
        initialProjects = data as ProjectItem[];
      }
    } catch {
      // Fallback on client
    }
  }

  return (
    <>
      <div className="film-grain" aria-hidden="true" />
      <SiteHeader />

      <main>
        <section className="section section-tinted section-archival">
          <div className="container">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Our Project</span>
            </nav>

            <div className="archival-head" style={{ textAlign: "left", marginLeft: 0 }}>
              <p className="eyebrow">Portfolio &middot; Kerobokan, Bali</p>
              <h1 style={{ fontSize: "clamp(2.6rem, 5vw, 4.2rem)" }}>Our Project</h1>
              <p className="archival-sub">
                Selected custom furniture, interior accessories, and decorative lighting crafted for homes, villas, cafés, and boutique spaces.
              </p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <ProjectShowcase initialProjects={initialProjects} />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
