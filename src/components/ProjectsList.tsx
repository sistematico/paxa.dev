// src/components/ProjectsList.tsx
"use client";

import Link from "next/link";
import { Bean, Bot, Calculator, FolderGit2, Radio } from "lucide-react";
import type { Project } from "@/actions/projects";
import {
  Card,
  CardBadge,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/Card";
import type { Dictionary } from "@/i18n";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Bean,
  Robot: Bot,
  Calculator,
  Radio,
  FolderGit2,
};

interface ProjectsListProps {
  projects: Project[];
  tech?: string;
  dict?: Dictionary["projects"];
}

export default function ProjectsList({
  projects,
  tech,
  dict,
}: ProjectsListProps) {
  const filteredProjects = tech
    ? projects.filter((project) =>
        project.tech.some((t) => t.toLowerCase() === tech.toLowerCase()),
      )
    : projects;

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {filteredProjects.map((project) => {
        const Icon = iconMap[project.icon || ""] || FolderGit2;

        return (
          <Card key={project.id}>
            <div className="flex items-center gap-3">
              <div className="shrink-0 size-10 rounded-lg bg-surface flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                <Icon className="size-5 text-accent" />
              </div>
              <CardTitle>{project.title}</CardTitle>
            </div>

            <CardDescription>{project.description}</CardDescription>

            <div className="flex flex-wrap gap-2">
              {project.tech.map((techItem) => (
                <CardBadge
                  key={techItem}
                  href={`/projetos?tech=${encodeURIComponent(techItem)}`}
                >
                  {techItem}
                </CardBadge>
              ))}
            </div>

            {(project.github || project.demo) && (
              <CardFooter>
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-accent hover:text-accent-hover transition-colors"
                  >
                    GitHub →
                  </a>
                )}
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-accent hover:text-accent-hover transition-colors"
                  >
                    Demo →
                  </a>
                )}
              </CardFooter>
            )}
          </Card>
        );
      })}

      {filteredProjects.length === 0 && (
        <div className="col-span-full text-center py-12">
          <p className="text-muted">
            {dict?.noProjectsFound ?? "Nenhum projeto encontrado"}
            {tech && (
              <>
                {" "}
                {dict?.noProjectsFor ?? "com"} <strong>{tech}</strong>
              </>
            )}
          </p>
          {tech && (
            <Link
              href="/projetos"
              className="text-sm text-accent hover:text-accent-hover mt-2 inline-block"
            >
              {dict?.seeAllProjects ?? "Ver todos os projetos →"}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
