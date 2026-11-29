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
    body: "I build complete web applications with React, TypeScript, Node.js and Supabase, connecting accessible interfaces with APIs, authentication and databases through deployment.",
    tags: ["React", "TypeScript", "Node.js", "REST APIs", "Supabase"],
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
    body: "Video editing and motion work that supports the message, with pacing, transitions, and visuals that keep people watching until the end.",
    tags: ["Premiere Pro", "DaVinci Resolve", "CapCut", "Motion"],
  },
];

export const aboutStats = [
  { value: "3+", label: "Years of experience" },
  { value: "20+", label: "Projects shipped" },
  { value: "10+", label: "Happy clients" },
];

export const aboutSummary =
  "Full-stack developer and UI/UX designer with 3 years of experience building responsive web and mobile applications with React, Next.js, TypeScript and Tailwind CSS. I design in Figma and build in production code, from government data systems at DOST to client platforms like Brioray, where the redesign improved user onboarding by 30% and usability by 45%. I also build full-stack features with Node.js, Supabase and Firebase, and produce video content for product and marketing teams.";

export const aboutImpact = [
  { value: "30%", label: "Better onboarding on Brioray" },
  { value: "45%", label: "Higher usability on Brioray" },
  { value: "60%", label: "Audience reach in two months" },
  { value: "40%", label: "More community engagement" },
];

export const aboutEducation = {
  degree: "BS in Information Technology",
  school: "University of Saint Louis Tuguegarao",
  period: "2020 – 2024",
};

export const aboutAwards: { title: string; detail: string; year: string }[] = [
  { title: "Gawad San Luis Award", detail: "For innovation in UI/UX design", year: "2024" },
  { title: "Computer System Servicing NC II", detail: "TESDA", year: "2023" },
  { title: "Research Presenter", detail: "LaborLinkz, national research conference in Boracay", year: "2023" },
];

export const aboutPrinciples = ["Problem solving", "Continuous learning", "Ship with care"];

export const aboutQuote = "Every problem has a solution. Keep learning, keep building.";

export const contactDetails = {
  phoneDisplay: "+63 952 469 4181",
  phoneHref: "tel:+639524694181",
  location: "Centro Santo Tomas, Isabela, Philippines",
  responseTime: "Usually replies within 24 hours",
};
