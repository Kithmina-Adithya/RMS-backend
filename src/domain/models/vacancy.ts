import { ExpandIcon } from "lucide-react";

export interface VacancyCard {
  vacancy_id: number;
  job_profile_id: number;
  job_profile_title: string;
  department_name: string;
  count: number;
  start_date: Date;
  end_date: Date;
  status: string;
}

export interface Vacancy {
  vacancy_id: number;
  job_profile_id: number;
  job_profile_title?: string;
  count: number;
  start_date: Date;
  end_date: Date;
  status?: string;
  cv_selectors: number[];
  interview_process: string[];
  performedByUserId?: number;
  created_at: Date;
  updated_at: Date;
  application_count?: number;
  max_vacancy_count?: number;
  selector_details?: SelectorDetail[];
  job_type?: string;
  description?: string;
  requirements?: string;
  additional_details?: string;
  work_location_type?: string;
}

export interface VacancyCandidatePage {
  vacancy_id: number;
  job_profile_id: number;
  job_profile_title: string;
  department_id?: number;
  department_name: string;
  carder_amount: number;
  count: number;
  status?: string;
  application_count?: number;
  selector_details?: SelectorDetail[];
  interviewers?: InterviewerDetail[];
  vacancy_completion?: number; // count - amount recruited / count * 100
}

export interface SelectorDetail {
  id: number;
  name: string;
}

export interface InterviewerDetail {
  id: number;
  name: string;
}

export interface CreateVacancyRequest {
  job_profile_id: number;
  count: number;
  start_date: Date;
  end_date: Date;
  status?: string;
  job_type?: string;
  description?: string;
  requirements?: string;
  additional_details?: string;
  work_location_type?: string; // e.g., Remote, On-site, Hybrid
  cv_selectors: number[];
  interview_process: string[];
  performedByUserId: number;
}

export interface AutoAssignSelectorsRequest {
  vacancy_id: number;
  job_profile_id: number;
  performedByUserId: number;
}

export interface UpdateVacancyRequest {
    job_profile_id?: number;
    vacancy_id: number;
    count?: number;
    start_date?: Date;
    end_date?: Date;
    status?: string;
    job_type?: string;
    description?: string;
    requirements?: string;
    additional_details?: string;
    work_location_type?: string; // e.g., Remote, On-site, Hybrid
    cv_selectors?: number[];
    interview_process?: string[];
    performedByUserId?: number;
    added_selectors?: number[];
    removed_selectors?: number[];
}

export interface RemoveVacancyRequest {
    vacancy_id: number;
    performedByUserId: number;
    status: string;
}

export interface InterviewProcessWithId {
    interview_process_id: number;
    name: string;
}

export interface AssignSelectorRequest {
    vacancy_id: number;
    selector_assignments: SelectorAssignment[];
    performedByUserId: number;
}

export interface SelectorAssignment {
    selector_id: number;
    application_ids: number[];
}

export interface UpdateCareerPageDetails {
    vacancy_id: number;
    job_type: string;
    description: string;
    requirements: string;
    additional_details?: string;
    work_location_type: string; // e.g., Remote, On-site, Hybrid
    performedByUserId: number;
}