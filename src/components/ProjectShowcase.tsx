"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_PROJECTS,
  STORAGE_KEY_PROJECTS,
  type ProjectItem,
} from "@/data/projects";
import { supabase } from "@/lib/supabase";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface ProjectShowcaseProps {
  initialProjects?: ProjectItem[];
}

export function ProjectShowcase({ initialProjects }: ProjectShowcaseProps) {
  const [projects, setProjects] = useState<ProjectItem[]>(
    initialProjects && initialProjects.length > 0 ? initialProjects : DEFAULT_PROJECTS
  );

  useEffect(() => {
    let active = true;

    async function load() {
      if (supabase) {
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: true });

        if (!active) return;
        if (!error && data && data.length > 0) {
          setProjects(data as ProjectItem[]);
          return;
        }
      }

      if (initialProjects && initialProjects.length > 0) return;

      try {
        const saved = localStorage.getItem(STORAGE_KEY_PROJECTS);
        if (saved && active) {
          const parsed = JSON.parse(saved) as ProjectItem[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setProjects(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [initialProjects]);

  return (
    <>
      <div className="project-grid">
        {projects.map((project) => (
          <article key={project.id} className="project-card">
            <div className="project-media">
              <img
                src={project.image || "/images/hero.jpg"}
                alt={project.alt || project.title}
                width={800}
                height={560}
                loading="lazy"
              />
            </div>
            <div className="project-body">
              <p className="card-meta">
                No. {project.roman} &middot; {project.type} &middot; {project.year}
              </p>
              <h2>{project.title}</h2>
              <p>{project.scope}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="project-cta">
        <div>
          <p className="eyebrow">Custom Project Inquiry</p>
          <h2>Have a space in mind?</h2>
          <p>
            Discuss your custom design, dimensions, and material choices directly with our workshop in Kerobokan, Bali.
          </p>
        </div>
        <a
          href="https://wa.me/6281236281209?text=Hello%20Sawah%20Interior%2C%20I%20would%20like%20to%20discuss%20a%20custom%20interior%20project."
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-whatsapp"
        >
          <WhatsAppIcon />
          <span>Consult via WhatsApp</span>
        </a>
      </div>
    </>
  );
}
