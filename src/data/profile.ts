/** Professional profile shared by the site and the resume PDF. */

import { requireProject, type ProjectSlug } from "@/data/projects";
import { siteOrigin } from "@/data/site-origin";

export interface SocialLink {
  label: "GitHub" | "LinkedIn" | "X" | "Email";
  href: string;
}

export interface YearMonth {
  year: number;
  month: number;
}

export interface DateRange {
  start: YearMonth;
  end: YearMonth | null;
}

export interface ExperienceRole {
  title: string;
  organization: string;
  organizationUrl?: string;
  location: string;
  range: DateRange;
  highlights: readonly string[];
}

export interface EducationEntry {
  credential: string;
  field: string;
  organization: string;
  organizationUrl?: string;
  startYear: number;
  endYear: number;
}

export interface SkillGroup {
  label: string;
  items: readonly string[];
}

export interface ProfileProject {
  name: string;
  summary: string;
  repository: string;
}

export interface CitedExperience {
  title: string;
  organization: string;
  organizationUrl?: string;
  location: string;
  range: DateRange;
  highlights: readonly string[];
}

export interface SpokenLanguage {
  name: string;
  proficiency: string;
}

export interface ResumeSections {
  summary: string;
  experience: string;
  projects: string;
  education: string;
  skills: string;
  languages: string;
}

export interface Profile {
  name: string;
  role: string;
  description: string;
  location: string;
  url: string;
  summary: string;
  biography: readonly string[];
  social: readonly SocialLink[];
  experience: readonly ExperienceRole[];
  education: readonly EducationEntry[];
  skills: readonly SkillGroup[];
  projects: readonly ProfileProject[];
  languages: readonly SpokenLanguage[];
}

const months: readonly string[] = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const resumeSections: ResumeSections = {
  summary: "Professional Summary",
  experience: "Experience",
  projects: "Projects",
  education: "Education",
  skills: "Skills",
  languages: "Languages",
};

const summary =
  "Technical lead and software engineer with 10+ years building production systems at North American startups, including two Y Combinator companies. I specialize in AI-native platforms, backend architecture, and the infrastructure that makes AI products reliable in production: MCP integrations, secure data pipelines, observability, and PII-safe workflows.";

const resumeProjectSlugs = [
  "checkowners",
  "mcp4api",
  "mcp-cross-exam",
  "echochain",
] as const satisfies readonly ProjectSlug[];

function resumeProjects(): readonly ProfileProject[] {
  return resumeProjectSlugs.map((slug) => {
    const project = requireProject(slug);

    return {
      name: project.name,
      summary: project.summary,
      repository: project.repository,
    };
  });
}

const experienceEntries = [
  {
    title: "Technical Lead",
    organization: "HockeyStack",
    organizationUrl: "https://www.hockeystack.com",
    location: "San Francisco, California",
    range: { start: { year: 2025, month: 11 }, end: null },
    highlights: [
      "Led Data and API Platform from roadmap through customer-facing release",
      "Built secure MCP infrastructure for agent access to external tools",
      "Enabled 1,000+ Composio connectors with OAuth and in-chat setup",
      "Built real-time Gmail ingestion with GCP Pub/Sub and ClickHouse",
      "Shipped Google Calendar and Outlook sync for agent workflows",
      "Shipped a 3-layer Object Registry for HubSpot and Salesforce",
      "Improved agent context using email messages, calendar events, and meeting notes",
      "Hardened sync monitoring, PII safety, CI, and production deploys",
    ],
  },
  {
    title: "Senior Software Engineer",
    organization: "Evidently",
    location: "San Francisco, California",
    range: { start: { year: 2024, month: 5 }, end: { year: 2025, month: 11 } },
    highlights: [
      "Migrated 12 GraphQL endpoints to FastAPI, reducing p95 latency by 35%",
      "Built cross-service tracing and middleware to log each error once",
      "Built Gemini OCR summarizer processing 10k+ clinical pages/day",
      "Automated SQL reporting across datasets with 1M+ rows",
      "Built API smoke and load tests using ApacheBench",
      "Built GCP-to-Slack alert triage with one-click trace links",
    ],
  },
  {
    title: "Senior Python Backend Engineer",
    organization: "Authentik Security",
    organizationUrl: "https://goauthentik.io",
    location: "Remote",
    range: { start: { year: 2023, month: 1 }, end: { year: 2024, month: 5 } },
    highlights: [
      "Built GitLab OAuth source to expand federated SSO options",
      "Added configurable denial messages to authentication flows",
      "Handled LDAP password exceptions for Lightweight LDAP (LLDAP) compatibility",
      "Improved developer setup docs and authentication error handling",
    ],
  },
  {
    title: "Software Engineer",
    organization: "BenchSci",
    organizationUrl: "https://www.benchsci.com",
    location: "Toronto, Ontario",
    range: { start: { year: 2021, month: 7 }, end: { year: 2023, month: 1 } },
    highlights: [
      "Built SLO-based alerting for critical API endpoints",
      "Built SLO dashboards for 12 APIs; cut error-budget alerts by 40%",
      "Automated Google Cloud Monitoring provisioning via Terraform",
      "Profiled search queries with the Search team, saving $18K/month",
      "Collaborated with Infrastructure to streamline CI/CD pipelines",
    ],
  },
  {
    title: "Software Engineer",
    organization: "Mezmo",
    organizationUrl: "https://www.mezmo.com",
    location: "Toronto, Ontario",
    range: { start: { year: 2017, month: 12 }, end: { year: 2021, month: 7 } },
    highlights: [
      "Led design and delivery of cloud-native logging integrations",
      "Built Docker, CircleCI, AWS CloudWatch, and S3 integrations for log ingestion",
      "Maintained LogDNA CLI and Python, Ruby, and Node.js libraries",
      "Built CI pipelines for open-source and internal repositories; cut build times by 60%",
    ],
  },
  {
    title: "Software Developer",
    organization: "NuraLogix Corporation",
    organizationUrl: "https://nuralogix.ai",
    location: "Toronto, Ontario",
    range: { start: { year: 2016, month: 5 }, end: { year: 2017, month: 12 } },
    highlights: [
      "Built Flask, Tornado, Meteor, and Express APIs for data retrieval",
      "Developed gRPC/Protobuf calls and WebRTC/Kurento communication",
      "Implemented Python wrappers for PostgreSQL, Redis, and StatsD",
      "Built Mocha/Chai end-to-end tests covering 85% of API endpoints",
    ],
  },
] as const satisfies readonly ExperienceRole[];

/** Widened so an optional organization URL stays readable on every role. */
const experience: readonly ExperienceRole[] = experienceEntries;

export const profile = {
  name: "Samir Musali",
  role: "Software Engineer & Open-Source Builder",
  description: "I build the infrastructure behind ambitious products.",
  location: "San Francisco, California",
  url: siteOrigin,
  summary,
  biography: [
    summary,
    "At HockeyStack, I led Data and API Platform initiatives, building agent-facing MCP infrastructure, enabling 1,000+ OAuth-connected integrations, and shipping real-time email, calendar, and CRM data pipelines. Previously, I built healthcare APIs and AI-powered document processing systems, authentication and SSO integrations, and cloud-native observability tooling.",
    "I also build open-source tools around emerging problems in software engineering and agentic AI, including checkOwners, mcp4api, mcp-cross-exam, and echoChain. What pulls me in are emerging problems with no established playbook, and turning first-principles thinking into practical, reliable engineering solutions.",
  ],
  social: [
    { label: "GitHub", href: "https://github.com/smusali" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/samirmusali" },
    { label: "X", href: "https://x.com/samirmusali" },
    { label: "Email", href: "mailto:samir.musali@gmail.com" },
  ],
  experience,
  education: [
    {
      credential: "Bachelor's Degree",
      field: "Computer Science",
      organization: "University of Waterloo",
      organizationUrl: "https://uwaterloo.ca",
      startYear: 2012,
      endYear: 2016,
    },
  ],
  skills: [
    { label: "Programming", items: ["Python", "JavaScript", "Ruby", "SQL"] },
    { label: "Backend", items: ["FastAPI", "GraphQL", "gRPC"] },
    {
      label: "Cloud and Data",
      items: ["Google Cloud", "AWS", "ClickHouse", "PostgreSQL", "Docker", "Terraform"],
    },
  ],
  projects: resumeProjects(),
  languages: [
    { name: "English", proficiency: "Full professional proficiency" },
    { name: "Azerbaijani", proficiency: "Native or bilingual proficiency" },
    { name: "Turkish", proficiency: "Native or bilingual proficiency" },
    { name: "Russian", proficiency: "Elementary proficiency" },
  ],
} satisfies Profile;

export function formatMonth(month: number): string {
  const label = months[month - 1];

  if (label === undefined) {
    throw new Error("Month is out of range.");
  }

  return label;
}

export function formatRange(range: DateRange): string {
  const start = `${formatMonth(range.start.month)} ${range.start.year}`;

  if (range.end === null) {
    return `${start} - Present`;
  }

  return `${start} - ${formatMonth(range.end.month)} ${range.end.year}`;
}

export function formatYears(startYear: number, endYear: number): string {
  return `${startYear} - ${endYear}`;
}

export function requireSocial(label: SocialLink["label"]): SocialLink {
  const match = profile.social.find((item) => item.label === label);

  if (match === undefined) {
    throw new Error("Social link is missing.");
  }

  return match;
}

type ExperienceEntry = (typeof experienceEntries)[number];

export type Organization = ExperienceEntry["organization"];

export type HighlightOf<O extends Organization> = Extract<
  ExperienceEntry,
  { organization: O }
>["highlights"][number];

export function requireRole(organization: Organization): ExperienceRole {
  const match = experienceEntries.find((role) => role.organization === organization);

  if (match === undefined) {
    throw new Error("Experience is missing.");
  }

  return match;
}

export function citeExperience<const O extends Organization>(
  organization: O,
  highlights: readonly HighlightOf<O>[],
): CitedExperience {
  const role = requireRole(organization);

  return {
    title: role.title,
    organization: role.organization,
    organizationUrl: role.organizationUrl,
    location: role.location,
    range: role.range,
    highlights: highlights.map((highlight) => {
      const match = role.highlights.find((item) => item === highlight);

      if (match === undefined) {
        throw new Error("Highlight is missing.");
      }

      return match;
    }),
  };
}
