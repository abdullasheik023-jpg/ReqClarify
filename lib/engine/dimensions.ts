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
    id: "platform",
    label: "Platform",
    description: "What kind of product this is: web app, mobile app, internal tool, or something else.",
    importance: 86,
    order: 1,
    assumption: "The platform was not confirmed; a responsive web application is assumed.",
    openQuestion: "What kind of product should this be — web, mobile, internal tool, or something else?",
  },
  {
    id: "audience",
    label: "Target users",
    description: "Who the product is for and what they need from it.",
    importance: 96,
    order: 2,
    assumption: "No specific audience was confirmed; target users are marked to be confirmed.",
    openQuestion: "Who is the main group of people this is for?",
  },
  {
    id: "problem",
    label: "Problem",
    description: "The pain or gap the project addresses today.",
    importance: 100,
    order: 3,
    assumption: "The problem behind the request was not described.",
    openQuestion: "What is the specific problem this project should solve?",
  },
  {
    id: "features",
    label: "Capabilities",
    description: "The concrete capabilities the first release needs.",
    importance: 92,
    order: 4,
    assumption: "No concrete capabilities were confirmed; the core workflow is marked to be defined.",
    openQuestion: "Which capabilities must the first release include?",
  },
  {
    id: "accounts",
    label: "Accounts & access",
    description: "Who signs in and what each person is allowed to do.",
    importance: 56,
    order: 5,
    assumption: "Account and access needs were not specified; no sign-in is assumed for the first release.",
    openQuestion: "Will the first release need sign-in or user roles?",
  },
  {
    id: "integrations",
    label: "Integrations",
    description: "Existing tools, data sources, or services it must connect to.",
    importance: 48,
    order: 6,
    assumption: "No integrations were specified; the first release is treated as standalone.",
    openQuestion: "Does it need to connect to any existing tools, payments, or data?",
  },
  {
    id: "quality",
    label: "Quality attributes",
    description: "Non-functional priorities such as speed, security, scale, and accessibility.",
    importance: 42,
    order: 7,
    assumption: "No quality priorities were specified; baseline web standards are assumed.",
    openQuestion: "Which quality attributes are non-negotiable for launch?",
  },
  {
    id: "outcomes",
    label: "Success measures",
    description: "How success will be measured after launch.",
    importance: 80,
    order: 8,
    assumption: "Success measures were not defined.",
    openQuestion: "How will you judge whether the first release succeeded?",
  },
  {
    id: "constraints",
    label: "Constraints",
    description: "Timeline, budget, team capacity, existing technology, or compliance.",
    importance: 74,
    order: 9,
    assumption: "Timeline, budget, and team capacity were not specified.",
    openQuestion: "What are the fixed constraints — deadline, budget, team, or technology?",
  },
  {
    id: "scope",
    label: "Release scope",
    description: "How much the first release should cover.",
    importance: 54,
    order: 10,
    assumption: "Release scope was not specified; requirements are written for a first release.",
    openQuestion: "What is the minimum the first release must ship?",
  },
];

export const DIMENSION_BY_ID = Object.fromEntries(
  DIMENSIONS.map((dimension) => [dimension.id, dimension]),
) as Record<DimensionId, DimensionDefinition>;

export function dimensionLabel(id: DimensionId): string {
  return DIMENSION_BY_ID[id].label;
}
