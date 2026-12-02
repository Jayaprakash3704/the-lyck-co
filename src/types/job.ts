export type JobStatus = "open" | "closed" | "draft";

export interface Job {
  id: string;
  title: string;
  slug: string;
  division: string;
  location: string;
  employmentType: string;
  summary: string;
  status: JobStatus;
}
