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
    verb: "develop",
    icon: Code2,
    headline: "Web applications built around your needs.",
    body: "I turn designs into working web applications, connecting the interface, user accounts, and data behind each feature. My work spans React and TypeScript through backend development and deployment.",
    tags: ["React", "TypeScript", "Node.js", "REST APIs", "Supabase"],
  },
  {
    id: "design",
    label: "Design",
    verb: "craft",
    icon: Palette,
    headline: "Design that helps people find their way.",
    body: "I use Figma to explore ideas, map user journeys, and design clear, consistent interfaces. Each decision starts with what people need to do and how to make that easier.",
    tags: ["Figma", "UI/UX", "Design systems", "Prototyping"],
  },
  {
    id: "edit",
    label: "Edit",
    verb: "create",
    icon: Clapperboard,
    headline: "Video that gives your story a clear voice.",
    body: "I bring footage together through considered pacing, sound, and motion graphics. Whether it’s a product video or a social campaign, I keep the message at the heart of the edit.",
    tags: ["Premiere Pro", "DaVinci Resolve", "CapCut", "Motion"],
  },
];

export const aboutStats = [
  { value: "3+", label: "Years of experience" },
  { value: "20+", label: "Projects delivered" },
  { value: "10+", label: "Clients supported" },
];

export const aboutSummary =
  "Over the past three years, I’ve worked on government data systems, client platforms, and web and mobile applications. At DOST, I built tools to help staff manage and understand program data. For Brioray, I designed and developed a platform redesign that improved onboarding by 30% and usability by 45%. Across these projects, I bring the same care to the interface, the code, and the way we work together.";

export const aboutImpact = [
  { value: "30%", label: "Better onboarding on Brioray" },
  { value: "45%", label: "Higher usability on Brioray" },
  { value: "60%", label: "Increase in reach over two months" },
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

export const aboutPrinciples = ["Problem solving", "Continuous learning", "Attention to detail"];

export const aboutQuote = "Every problem has a solution. Keep learning, keep building.";

export const contactDetails = {
  phoneDisplay: "+63 952 469 4181",
  phoneHref: "tel:+639524694181",
  location: "Centro Santo Tomas, Isabela, Philippines",
  responseTime: "Usually replies within 24 hours",
};
