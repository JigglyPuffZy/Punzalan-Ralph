export interface ExperienceAchievement {
  title: string;
  description: string;
  icon: "chart" | "rocket" | "layers" | "video" | "design" | "code";
}

import { experienceLogos } from "./experienceAssets";

export interface ExperienceRole {
  id: string;
  company: string;
  title: string;
  period: string;
  initials: string;
  logoSrc?: string;
  employmentType: string;
  location: string;
  duration: string;
  summary: string;
  isCurrent?: boolean;
  focusAreas: string[];
  technologies: string[];
  responsibilities: string[];
  achievements: ExperienceAchievement[];
}

/** @deprecated Use experienceRoles */
export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  type: string;
  description?: string;
  technologies?: string[];
  highlights: string[];
}

export const experienceRoles: ExperienceRole[] = [
  {
    id: "dost",
    company: "Department of Science and Technology Region II",
    title: "Web Developer & Video Editor",
    period: "March 2026 – June 2026",
    initials: "DS",
    logoSrc: experienceLogos.dost,
    employmentType: "Contract",
    location: "Tuguegarao City, Cagayan",
    duration: "4 months",
    summary:
      "Web developer and video editor supporting DOST Region II with dashboard development, data visualization, and multimedia content for public science programs.",
    isCurrent: true,
    focusAreas: ["Dashboards", "Data Viz", "Video Production"],
    technologies: ["React", "JavaScript", "HTML", "CSS", "Adobe Premiere Pro", "DaVinci Resolve"],
    responsibilities: [
      "Gathered requirements directly with DOST staff, then tested, debugged and deployed each system.",
      "Built and maintained web dashboards and data visualizations for regional science program reporting.",
      "Produced and edited promotional and event videos for DOST programs and community initiatives.",
    ],
    achievements: [
      {
        title: "CEST Dashboard & STARBOOKS Tracker",
        description:
          "One integrated platform for monitoring CEST (Community Empowerment through Science and Technology) projects and tracking STARBOOKS, with interactive dashboards, data visualizations and reports for stakeholders.",
        icon: "chart",
      },
      {
        title: "Customer Satisfaction Feedback System",
        description: "Web system for tracking and evaluating customer satisfaction feedback on DOST services.",
        icon: "layers",
      },
      {
        title: "OSG Data Management System",
        description: "Data management system for DOST's lawsuit and legal case records, easy for staff to find and access.",
        icon: "code",
      },
      {
        title: "Video Production",
        description: "Promotional and event videos for DOST programs and community initiatives.",
        icon: "video",
      },
    ],
  },
  {
    id: "one-over-zero",
    company: "One Over Zero Technologies, Inc.",
    title: "Junior Front-End Developer",
    period: "January 2026 – June 2026",
    initials: "OZ",
    logoSrc: experienceLogos["one-over-zero"],
    employmentType: "Part-time",
    location: "Makati City",
    duration: "6 months",
    summary:
      "Front-end developer building scalable web applications with React, Next.js, TypeScript, and Tailwind CSS.",
    focusAreas: ["Front-End", "UI Systems", "Performance"],
    technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS", "JavaScript"],
    responsibilities: [
      "Developed and maintained enterprise and client-facing web applications using React.js, Next.js, TypeScript and Tailwind CSS.",
      "Built reusable UI components and optimized application performance for consistent behavior across devices.",
      "Integrated REST APIs and third-party services to support business requirements.",
      "Collaborated with UI/UX designers, back-end developers and stakeholders, and took part in code reviews, testing and deployments.",
    ],
    achievements: [
      {
        title: "Performance Optimization",
        description: "Optimized application performance for consistent behavior across devices.",
        icon: "rocket",
      },
      {
        title: "API Integration",
        description: "Integrated REST APIs and third-party services to support business requirements.",
        icon: "code",
      },
      {
        title: "Reusable UI Systems",
        description: "Built reusable UI components shared across enterprise and client-facing apps.",
        icon: "layers",
      },
    ],
  },
  {
    id: "va4u",
    company: "VA4U",
    title: "Front-End Developer",
    period: "October 2025",
    initials: "VA",
    logoSrc: experienceLogos.va4u,
    employmentType: "Project-Based",
    location: "Melbourne, Australia",
    duration: "1 month",
    summary:
      "Front-end developer working on the Australian Rewards Club platform with React and Tailwind CSS.",
    focusAreas: ["Landing Pages", "UX Polish", "React"],
    technologies: ["React", "Tailwind CSS", "JavaScript"],
    responsibilities: [
      "Built and optimized the user interface of the Australian Rewards Club website using React and Tailwind CSS.",
      "Redesigned the prize-section landing page for clearer visual hierarchy, responsiveness and accessibility.",
      "Worked with the design and back-end teams to keep the platform consistent and modern.",
    ],
    achievements: [
      {
        title: "ARC Prize-Section Landing Page",
        description: "Redesigned for clearer visual hierarchy, responsiveness and accessibility.",
        icon: "design",
      },
      {
        title: "Platform Consistency",
        description: "Kept the platform consistent and modern alongside the design and back-end teams.",
        icon: "layers",
      },
    ],
  },
  {
    id: "caribbean-led",
    company: "Caribbean LED Solutions",
    title: "Front-End Developer, UI/UX & Video Editor",
    period: "November 2024 – February 2026",
    initials: "CL",
    logoSrc: experienceLogos["caribbean-led"],
    employmentType: "Remote",
    location: "Curepe, Trinidad and Tobago",
    duration: "16 months",
    summary:
      "Front-end developer and UI/UX designer leading product interface work from Figma design through React implementation.",
    focusAreas: ["UI/UX", "Product UI", "Design Systems"],
    technologies: ["Figma", "React", "Tailwind CSS", "JavaScript", "HTML", "CSS"],
    responsibilities: [
      "Designed the entire Brioray platform UI in Figma and built it in React.",
      "Delivered responsive, accessible, high-performance interfaces consistent across desktop, tablet and mobile.",
      "Created marketing graphics, infographics and branded visual assets for campaigns.",
      "Edited promotional, educational and social media videos with motion graphics, subtitles, color correction and audio cleanup.",
    ],
    achievements: [
      {
        title: "Brioray Platform",
        description: "Redesigned in Figma and built in React, improving user onboarding by 30% and overall usability by 45%.",
        icon: "code",
      },
      {
        title: "Responsive & Accessible",
        description: "Consistent, high-performance interfaces across desktop, tablet and mobile.",
        icon: "design",
      },
      {
        title: "Campaign Visuals",
        description: "Marketing graphics, infographics and branded assets that increased campaign engagement.",
        icon: "layers",
      },
      {
        title: "Video Editing",
        description: "Promotional, educational and social videos with motion graphics, subtitles and color correction.",
        icon: "video",
      },
    ],
  },
  {
    id: "dilg",
    company: "DILG",
    title: "Secretary / Social Media Manager",
    period: "August 2024 – November 2024",
    initials: "DI",
    logoSrc: experienceLogos.dilg,
    employmentType: "Full-time",
    location: "Santo Tomas, Isabela",
    duration: "4 months",
    summary:
      "Managed documentation, social campaigns, and operational support for internal and public-facing communications.",
    focusAreas: ["Documentation", "Social Media", "Operations"],
    technologies: ["Canva", "Microsoft Office", "Social Platforms"],
    responsibilities: [
      "Digitized office workflows, cutting document retrieval time in half.",
      "Designed social media content for SK and barangay initiatives, increasing community engagement by 40%.",
    ],
    achievements: [
      {
        title: "Digitized Workflows",
        description: "Cut document retrieval time in half.",
        icon: "layers",
      },
      {
        title: "Community Engagement +40%",
        description: "Social media content for SK and barangay initiatives.",
        icon: "design",
      },
    ],
  },
  {
    id: "lgu-sto-tomas",
    company: "LGU Sto. Tomas",
    title: "Social Media Manager / UI/UX Designer",
    period: "June 2024 – August 2024",
    initials: "LG",
    logoSrc: experienceLogos["lgu-sto-tomas"],
    employmentType: "Contract",
    location: "Sto. Tomas, Isabela",
    duration: "3 months",
    summary:
      "Redesigned internal UI patterns and managed public communications with consistent brand presentation.",
    focusAreas: ["UI Redesign", "Communications", "Branding"],
    technologies: ["Figma", "Canva", "Social Platforms"],
    responsibilities: [
      "Redesigned internal systems so staff could navigate them 25% faster.",
      "Managed daily social media content, increasing audience reach by 60% in two months.",
    ],
    achievements: [
      {
        title: "Internal Systems Redesign",
        description: "Staff could navigate the redesigned systems 25% faster.",
        icon: "design",
      },
      {
        title: "Audience Reach +60%",
        description: "Daily social media content grew reach by 60% in two months.",
        icon: "rocket",
      },
    ],
  },
  {
    id: "freelance",
    company: "Freelance / Client Projects",
    title: "Front-End Developer & UI/UX Designer",
    period: "November 2023 – June 2024",
    initials: "FL",
    logoSrc: experienceLogos.freelance,
    employmentType: "Freelance",
    location: "Santo Tomas, Isabela",
    duration: "8 months",
    summary:
      "Independent client work spanning UI prototyping, front-end foundations, and end-to-end product delivery.",
    focusAreas: ["Freelance Delivery", "Prototyping", "Front-End"],
    technologies: ["React", "Figma", "HTML", "CSS", "JavaScript"],
    responsibilities: [
      "Delivered client projects from concept and wireframes through front-end build.",
      "Created UI prototypes to validate ideas before development.",
      "Managed timelines and communication for independent client engagements.",
    ],
    achievements: [
      {
        title: "Independent Delivery",
        description: "Shipped multiple client projects with full ownership of UI and front-end work.",
        icon: "rocket",
      },
      {
        title: "UI Prototyping",
        description: "Used Figma prototypes to align stakeholders before writing code.",
        icon: "design",
      },
      {
        title: "Front-End Foundations",
        description: "Built scalable HTML, CSS, and React foundations for long-term client sites.",
        icon: "code",
      },
    ],
  },
];

export const experiences = experienceRoles.map((role) => ({
  id: role.id,
  company: role.company,
  role: role.title,
  period: role.period,
  type: `${role.employmentType} · ${role.location}`,
  description: role.summary,
  technologies: role.technologies,
  highlights: role.achievements.map((a) => a.title),
}));
