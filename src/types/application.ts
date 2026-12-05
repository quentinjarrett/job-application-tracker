import type { Status } from "../constants/statuses";

export interface ApplicationFormValues {
  company: string;
  jobTitle: string;
  location: string;
  dateApplied: string;
  status: Status;
  salaryMin: string;
  salaryMax: string;
  interviewDate: string;
  offerAmount: string;
  contactEmail: string;
  notes: string;
}

export interface JobApplication extends ApplicationFormValues {
  id: string;
}
