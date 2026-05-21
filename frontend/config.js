export const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

export const STATUS_FLOW = {
  OPEN: ["INVESTIGATING", "ARCHIVED"],
  INVESTIGATING: ["RESOLVED"],
  RESOLVED: ["ARCHIVED"],
  ARCHIVED: ["OPEN"]
};

export const CATEGORIES = ["IT", "SAFETY", "FACILITIES", "OTHER"];

export const SEVERITIES = ["LOW", "MEDIUM", "HIGH"];