/** Open-source projects shared by the portfolio pages and the resume. */

import { siteOrigin } from "@/data/site-origin";

const githubOwner = "smusali";

type RepositoryName = "checkOwners" | "echoChain" | "mcp4api" | "mcp-cross-exam";

interface ProjectLocations {
  repository: string;
  documentation: string;
}

/** Pages path is the repository name. GitHub Pages paths are case-sensitive. */
function projectLocations(repositoryName: RepositoryName): ProjectLocations {
  return {
    repository: `https://github.com/${githubOwner}/${repositoryName}`,
    documentation: new URL(`${repositoryName}/`, `${siteOrigin}/`).href,
  };
}

export interface Project {
  slug: string;
  name: string;
  summary: string;
  problem: string;
  solution: string;
  architecture: string;
  highlights: readonly string[];
  technologies: readonly string[];
  featured: boolean;
  repository: string;
  documentation: string;
  packageUrl: string;
}

export interface ProjectLink {
  label: "Repository" | "Documentation" | "Package";
  href: string;
}

export const projects = [
  {
    slug: "checkowners",
    name: "checkOwners",
    summary:
      "Infers code ownership from Git history and review evidence, and surfaces knowledge-concentration risks.",
    problem:
      "Committed CODEOWNERS rules drift from the people who write and review the code, which hides knowledge concentration.",
    solution:
      "checkOwners reads git locally, scores each path from recency, frequency, blame, reviews, and change survival, then compares those owners with the committed rules.",
    architecture:
      "Local history, plus optional GitHub review data, becomes ownership scores, separate evidence quality, and drift severity. The same CODEOWNERS matcher backs generate, validate, and drift. Network access is opt-in.",
    highlights: [
      "Scores ownership from five git and review signals and keeps evidence quality out of the score.",
      "Reports knowledge concentration, including truck factor and drift between inferred and declared owners.",
      "Runs offline by default and can comment on pull requests from a GitHub Action.",
    ],
    technologies: ["Python", "Git"],
    featured: true,
    ...projectLocations("checkOwners"),
    packageUrl: "https://pypi.org/project/checkowners/",
  },
  {
    slug: "echochain",
    name: "echoChain",
    summary:
      "Measures information degradation, factual consistency, and semantic drift across LLM transformations.",
    problem: "Passing an answer through a chain of model rewrites changes its claims, and that change is hard to measure.",
    solution: "echoChain starts from a seed, rewrites it through a fixed model schedule, and records judge scores.",
    architecture:
      "Question steps are scored for answerability and answer steps for fidelity, with claim verdicts when the seed lists claims. The analyze command reads finished runs. Lexical comparison is built in, and sentence-transformer scores stay behind the optional baseline extra.",
    highlights: [
      "Separates answerability from fidelity, with optional claim-level verdicts.",
      "Compares rotating schedules with same-model, identity, and paraphrase controls.",
      "Keeps neural similarity off unless the baseline extra is installed.",
    ],
    technologies: ["Python"],
    featured: true,
    ...projectLocations("echoChain"),
    packageUrl: "https://pypi.org/project/echoChain/",
  },
  {
    slug: "mcp4api",
    name: "mcp4api",
    summary: "Generates MCP servers from OpenAPI specifications and verifies the generated tools.",
    problem: "An OpenAPI document does not show which operations an agent can actually call.",
    solution:
      "mcp4api generates an MCP server from the spec, calls every generated tool against the API, and reports the failures.",
    architecture:
      "Ingest normalizes OpenAPI 3.0, 3.1, 3.2, and Swagger 2.0 into endpoints.json. Curate writes tools.yaml. Emit writes the Python server. Verify writes the report. A matching input hash skips the model, and emit will not overwrite a generated file whose digest changed.",
    highlights: [
      "Normalizes OpenAPI and Swagger into one endpoint document before any code is generated.",
      "Records failed tools as known gaps instead of repairing them.",
      "Reruns offline from a committed manifest and cassettes.",
    ],
    technologies: ["Python", "OpenAPI", "MCP"],
    featured: true,
    ...projectLocations("mcp4api"),
    packageUrl: "https://pypi.org/project/mcp4api/",
  },
  {
    slug: "mcp-cross-exam",
    name: "mcp-cross-exam",
    summary:
      "Audits MCP servers for protocol violations, session failures, and tool-contract inconsistencies.",
    problem: "A server can complete a handshake and still break sessions or disagree with its tool schemas.",
    solution:
      "mcp-cross-exam connects to one server, runs transport, session, and schema probes, and writes a scored report.",
    architecture:
      "The run lists tools, records each probe call, and turns a contract mismatch into a finding. The score starts at 100 and subtracts capped penalties. Stdio and loopback are local. Any other host must be allowlisted, and credentials are redacted from the run directory.",
    highlights: [
      "Probes transport negotiation, session expiry, and schema contracts, including undeclared required arguments.",
      "Scores findings from severity, effect, and scope, with a cap per tool.",
      "Refuses non-local targets unless they are explicitly allowed.",
    ],
    technologies: ["Python", "MCP"],
    featured: true,
    ...projectLocations("mcp-cross-exam"),
    packageUrl: "https://pypi.org/project/mcp-cross-exam/",
  },
] as const satisfies readonly Project[];

export type ProjectSlug = (typeof projects)[number]["slug"];

export function projectLinks(project: Project): readonly ProjectLink[] {
  return [
    { label: "Repository", href: project.repository },
    { label: "Documentation", href: project.documentation },
    { label: "Package", href: project.packageUrl },
  ];
}

export function requireProject(slug: ProjectSlug): (typeof projects)[number] {
  const match = projects.find((project) => project.slug === slug);

  if (match === undefined) {
    throw new Error("Project is missing.");
  }

  return match;
}
