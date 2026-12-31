import type { DimensionId } from "./schemas";

export interface DimensionDefinition {
  id: DimensionId;
  label: string;
  description: string;
  /** Drives which gaps become questions when there are more gaps than question slots. */
  importance: number;
  /** Position in the clarification conversation. */
  order: number;
  /** Used in the brief when the dimension is still unanswered. */
  assumption: string;
  openQuestion: string;
}

export const DIMENSIONS: DimensionDefinition[] = [
  {
    id: "overview",
    label: "Project overview",
    description: "What the project is and the outcome it is aiming for.",
    importance: 100,
    order: 1,
    assumption: "The project overview is limited to the original request.",
    openQuestion: "Can you summarise the project in one or two sentences?",
  },
  {
    id: "problem",
    label: "Problem statement",
    description: "The pain or gap the project addresses today.",
    importance: 98,
    order: 2,
    assumption: "The problem behind the request was not described explicitly.",
    openQuestion: "What is the specific problem this project should solve?",
  },
  {
    id: "users",
    label: "Target users",
    description: "Who the product is for and what they need from it.",
    importance: 96,
    order: 3,
    assumption: "No specific audience was named; target users are inferred from the project domain.",
    openQuestion: "Who is the main group of people this is for?",
  },
  {
    id: "functional",
    label: "Functional requirements",
    description: "The concrete capabilities the first release needs.",
    importance: 94,
    order: 4,
    assumption: "No concrete capabilities were confirmed; the core workflow is marked to be defined.",
    openQuestion: "Which capabilities must the first release include?",
  },
  {
    id: "nonFunctional",
    label: "Non-functional requirements",
    description: "Quality attributes such as reliability, safety, security, performance, and accessibility.",
    importance: 72,
    order: 5,
    assumption: "No non-functional requirements were stated; baseline quality requirements are proposed as assumptions.",
    openQuestion: "Which quality, safety, or reliability requirements are non-negotiable?",
  },
  {
    id: "platform",
    label: "Platform & technology",
    description: "The kind of product, its technology stack, and any hardware or tools it depends on.",
    importance: 88,
    order: 6,
    assumption: "The platform and technology stack were not confirmed; a sensible default is proposed as an assumption.",
    openQuestion: "What platform and technology should this be built on?",
  },
  {
    id: "constraints",
    label: "Constraints",
    description: "Timeline, budget, team capacity, hardware, connectivity, safety, or compliance limits.",
    importance: 76,
    order: 7,
    assumption: "Timeline, budget, and other constraints were not specified.",
    openQuestion: "What are the fixed constraints — deadline, budget, team, technology, or safety?",
  },
  {
    id: "integrations",
    label: "Integrations & dependencies",
    description: "Existing tools, data sources, hardware, or services it must connect to.",
    importance: 58,
    order: 8,
    assumption: "No integrations were specified; the first release is treated as standalone.",
    openQuestion: "Does it need to connect to any existing tools, hardware, or data sources?",
  },
  {
    id: "metrics",
    label: "Success measures",
    description: "How success will be measured after launch.",
    importance: 82,
    order: 9,
    assumption: "Success measures were not stated; domain-relevant measures are proposed for confirmation.",
    openQuestion: "How will you judge whether the first release succeeded?",
  },
  {
    id: "outcomes",
    label: "Expected outcomes",
    description: "The change the project should create for its users.",
    importance: 84,
    order: 10,
    assumption: "The expected outcome is inferred from the requested capabilities.",
    openQuestion: "What should be different for users once the project is live?",
  },
];

export const DIMENSION_BY_ID = Object.fromEntries(
  DIMENSIONS.map((dimension) => [dimension.id, dimension]),
) as Record<DimensionId, DimensionDefinition>;

export function dimensionLabel(id: DimensionId): string {
  return DIMENSION_BY_ID[id].label;
}
