export type ServiceApprovalStatus = "approved" | "provisional" | "future";

export interface Service {
  id: string;
  title: string;
  slug: string;
  brandSlug: string;
  summary: string;
  details?: string;
  approvalStatus: ServiceApprovalStatus;
  highlights?: string[];
}
