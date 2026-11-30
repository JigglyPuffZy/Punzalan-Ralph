import profilePhoto from "../assets/profile.jpg";

export interface SkillGroup {
  id: string;
  title: string;
  skills: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: "design",
    title: "Design & Creative",
    skills: ["Figma", "Adobe XD", "Canva", "Photoshop", "Framer Motion", "DaVinci Resolve", "CapCut"],
  },
  {
    id: "frontend",
    title: "Frontend",
    skills: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "Vite",
      "HTML",
      "CSS",
      "Alpine.js",
      "Angular",
      "React Native",
    ],
  },
  {
    id: "backend",
    title: "Backend & DevOps",
    skills: [
      "Node.js",
      "Express",
      "REST APIs",
      "Laravel",
      "PHP",
      "MongoDB",
      "Supabase",
      "Firebase",
      "OpenAI API",
      "Gemini API",
      "Git",
      "GitHub",
      "Vercel",
    ],
  },
  {
    id: "platforms",
    title: "Platforms & CMS",
    skills: [
      "WordPress",
      "Webflow",
      "Divi",
      "Elementor",
      "GoHighLevel",
      "Flutter",
      "Dart",
      "Expo Go",
    ],
  },
  {
    id: "video",
    title: "Video",
    skills: ["Adobe Premiere Pro", "DaVinci Resolve", "CapCut"],
  },
];

export const productWorkflow = [
  "Project Brief",
  "User Goals",
  "Clear Roadmap",
  "Clean Interface",
  "Working Product",
  "Test & Improve",
  "Go Live",
];

export const videoWorkflow = [
  "Creative Vision",
  "Asset Setup",
  "Rough Cut",
  "Motion & VFX",
  "Sound Design",
  "Color Correction",
  "Final Delivery",
];

export const contactQuotes = [
  "Tell me what you’re working on and what you’d like to achieve.",
  "I’ll help you find a practical way to bring your idea to life.",
  "Have an idea or a question? I’d be glad to hear from you.",
];

export const navLinks = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#services", label: "Services" },
  { href: "#contact", label: "Contact" },
];

/** Shared section header copy — eyebrow matches nav labels; title uses green accent word(s) */
export const sectionHeaders = {
  about: {
    eyebrow: "About",
    titleLead: "About",
    titleAccent: "Me",
    subtitle:
      "Full-stack developer, UI/UX designer, and video editor based in Isabela, Philippines.",
  },
  experience: {
    eyebrow: "Experience",
    titleLead: "Career",
    titleAccent: "Journey",
    subtitle: "The teams, projects, and people who have shaped the way I work.",
  },
  projects: {
    eyebrow: "Projects",
    titleLead: "Selected Work Across",
    titleAccent: "Digital & Video",
    subtitle:
      "A selection of websites, apps, interface designs, and videos I’ve worked on.",
  },
  skills: {
    eyebrow: "Skills",
    titleLead: "Tools &",
    titleAccent: "Technologies",
    subtitle:
      "The tools I use to design, develop, and bring each project together.",
  },
  workflow: {
    eyebrow: "Workflow",
    titleLead: "From Idea to",
    titleAccent: "Launch",
    subtitle:
      "A clear process for turning your brief into a finished product or video.",
  },
  contact: {
    eyebrow: "Contact",
    titleLead: "Have a",
    titleAccent: "Project",
    titleTrailing: " in Mind?",
    subtitle: undefined,
  },
} as const;

export const socialLinks = [
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "GitHub", href: "https://github.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Facebook", href: "https://facebook.com" },
];

export const contactEmail = "ralphmatthewpunzalan23@gmail.com";

/** Bump `resumeVersion` when you replace the PDF in public/resume/ */
export const resumeVersion = "20260715";
export const resumePdfUrl = `/resume/R4lph-Punzalan-Resume.pdf?v=${resumeVersion}`;
export const resumeDownloadName = "R4lph-Punzalan-Resume.pdf";

export const heroSocialLinks = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Facebook", href: "https://facebook.com" },
  { label: "Email", href: `mailto:${contactEmail}` },
];

export const heroCopy = {
  tagline: "Full-Stack Developer · UI/UX Designer · Video Editor",
  headline: {
    line1: "Thoughtful Design. Reliable Development.",
    line2: "Ideas Brought to Life.",
  },
  description:
    "I help businesses turn ideas into websites, apps, and videos that connect with their audience. From the first sketch to launch, I bring design and development together.",
};

/** Profile photo for About section */
export const profileImage = {
  src: profilePhoto,
  fallback: "/images/profile.jpg",
  alt: "R4lph Matthew Punzalan, Full-Stack Developer, UI/UX Designer & Video Editor",
};

export const brandLogo = {
  src: "/images/logo.png",
  alt: "R4lph, Full-Stack Developer, UI/UX Designer & Video Editor",
};
