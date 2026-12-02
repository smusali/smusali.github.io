/** Consulting expertise, collaboration options, and cited experience. */

import { citeExperience, type CitedExperience } from "@/data/profile";

export interface ExpertiseArea {
  title: string;
  summary: string;
  problems: readonly string[];
}

export interface CollaborationOption {
  title: string;
  summary: string;
  showProjects: boolean;
}

export const collaborationSubject = "Collaboration";

export const consultingSummary =
  "I consult and collaborate on platform and backend architecture, production AI and agent infrastructure, and API integrations and developer tooling.";

export const expertiseAreas = [
  {
    title: "Platform and backend architecture",
    summary: "Production backends, data paths, and the operational controls around them.",
    problems: [
      "An API is hard to operate because latency, errors, and deploys are not visible together.",
      "An API migration has to keep a measured latency result.",
      "A real-time email, calendar, or CRM pipeline has to stay reliable.",
    ],
  },
  {
    title: "Production AI and agent infrastructure",
    summary:
      "Agent access to external tools, MCP servers, and workflows that keep production data usable without exposing PII.",
    problems: [
      "An agent needs external tools without bypassing OAuth or PII controls.",
      "An MCP server needs its session and tool contract checked.",
      "Model rewrites change claims, and that change needs to be measured.",
    ],
  },
  {
    title: "API integrations and developer tooling",
    summary: "OAuth and SSO integrations, ingestion connectors, and the libraries and pipelines used to ship them.",
    problems: [
      "A product needs many third-party connectors without a separate project for each vendor.",
      "Federated sign-in has to cover another provider, and authentication failures have to be clear.",
      "Ingestion connectors need maintained client libraries and a CI path.",
    ],
  },
] as const satisfies readonly ExpertiseArea[];

export const collaborationOptions = [
  {
    title: "Technical advisory",
    summary: "A focused review of a platform, an agent integration, or an API design.",
    showProjects: false,
  },
  {
    title: "Engineering collaboration",
    summary:
      "Hands-on work on backend services, data pipelines, agent infrastructure, or the tooling around them.",
    showProjects: false,
  },
  {
    title: "Open source",
    summary: "Collaboration on the published tools, from problem framing through a working implementation.",
    showProjects: true,
  },
] as const satisfies readonly CollaborationOption[];

export const relevantExperience = [
  citeExperience("HockeyStack", [
    "Built secure MCP infrastructure for agent access to external tools",
    "Enabled 1,000+ Composio connectors with OAuth and in-chat setup",
  ]),
  citeExperience("Evidently", [
    "Migrated 12 GraphQL endpoints to FastAPI, reducing p95 latency by 35%",
    "Built Gemini OCR summarizer processing 10k+ clinical pages/day",
  ]),
  citeExperience("Authentik Security", [
    "Built GitLab OAuth source to expand federated SSO options",
    "Improved developer setup docs and authentication error handling",
  ]),
  citeExperience("Mezmo", [
    "Led design and delivery of cloud-native logging integrations",
    "Maintained LogDNA CLI and Python, Ruby, and Node.js libraries",
  ]),
  citeExperience("BenchSci", [
    "Built SLO-based alerting for critical API endpoints",
    "Automated Google Cloud Monitoring provisioning via Terraform",
  ]),
] as const satisfies readonly CitedExperience[];
