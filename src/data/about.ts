import { Clapperboard, Code2, Palette, type LucideIcon } from "lucide-react";

export type ModeId = "build" | "design" | "edit";

export const aboutModes: {
  id: ModeId;
  label: string;
  verb: string;
  icon: LucideIcon;
  headline: string;
  body: string;
  tags: string[];
}[] = [
  {
    id: "build",
    label: "Build",
    verb: "ship",
    icon: Code2,
    headline: "Production-ready interfaces, not just mockups.",
    body: "I write React and TypeScript, structure components cleanly, and care about performance, accessibility, and what happens after deploy.",
    tags: ["React", "TypeScript", "Tailwind", "Vite", "Supabase"],
  },
  {
    id: "design",
    label: "Design",
    verb: "craft",
    icon: Palette,
    headline: "Layouts that feel obvious the first time you use them.",
    body: "From wireframes to polished UI, I focus on hierarchy, spacing, and flows that make products easy to understand without a manual.",
    tags: ["Figma", "UI/UX", "Design systems", "Prototyping"],
  },
  {
    id: "edit",
    label: "Edit",
    verb: "tell",
    icon: Clapperboard,
    headline: "Stories cut with rhythm, clarity, and intent.",
    body: "Video editing and motion work that supports the message — pacing, transitions, and visuals that keep people watching until the end.",
    tags: ["Premiere Pro", "DaVinci Resolve", "CapCut", "Motion"],
  },
];

export const aboutStats = [
  { value: "3+", label: "Years of experience" },
  { value: "20+", label: "Projects shipped" },
  { value: "10+", label: "Happy clients" },
];

export const aboutPrinciples = ["Problem solving", "Continuous learning", "Ship with care"];

export const aboutQuote = "Every problem has a solution. Keep learning, keep building.";

export const contactDetails = {
  phoneDisplay: "0945 338 6067",
  phoneHref: "tel:+639453386067",
  location: "Centro Santo Tomas, Isabela, Philippines",
  responseTime: "Usually replies within 24 hours",
};
