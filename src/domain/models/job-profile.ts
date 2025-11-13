export interface JobProfile {
  job_profile_id: number;
  job_profile_title: string;
  department_id: number;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  certifications?: string;
  carder_amount?: number;
  reporting_job_id?: number;
  status: string;
  rejection_reason?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface JobProfileWithVacancyDetails {
  job_profile_id: number;
  job_profile_title: string;
  department_id: number;
  department_name?: string;
  vacancy_id: number;
}

export interface CreateJobProfileRequest {
  job_profile_title: string;
  department_id: number;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  certifications?: string;
  carder_amount?: number;
  reporting_job_id?: number;
  performedByUserId: number;
  status?: string; // 'pending', 'approved', 'rejected'
}

export interface UpdatePendingJobProfileRequest {
  job_profile_id: number;
  job_profile_title: string;
  department_id: number;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  certifications?: string;
  carder_amount?: number;
  reporting_job_id?: number;
  performedByUserId: number;
  status?: string; // 'pending', 'approved', 'rejected'
}

export interface JobProfileResponse {
  job_profile_id: number;
  job_profile_title: string;
  department_id: number;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  certifications?: string;
  requirements?: string;
  carder_amount?: number;
  reporting_job_id?: number;
  status: string;
  rejection_reason?: string;
  department_name?: string;
  no_of_users?: number;
}

export interface JobProfileGetAllResponse {
  job_profile_id: number;
  job_profile_title: string;
  department_id: number;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  certifications?: string;
  carder_amount?: number;
  reporting_job_id?: number;
  status?: string;
  rejection_reason?: string;
  department_name?: string;
  no_of_users?: number;
  has_vacancies?: boolean;
}

export interface JobProfileCardViewResponse {
  job_profile_id: number,
  job_profile_title: string,
  department_id: number,
  department_name?: string,
  status: string,
  no_of_users?: number
}

export interface JobProfileReporting{
  job_profile_id: number;
  job_profile_title: string;
}

export interface JobProfileGetByIdResponse {
  job_profile_id: number;
  job_profile_title: string;
  department_name: string;
  reporting_job_id?: number;
  reporting_job_role: string;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  certifications?: string;
  carder_amount?: number;
  minimum_carder_amount: number;
  no_of_users: number;
  vacancy_count: number;
  status: string;
}

export interface ApproveJobProfileRequest {
  job_profile_id: number;
  performedByUserId: number;
}

// export interface CreateJobProfileWithPdfRequest {
//     job_profile_title: string;
//     department_id: number;
//     performedByUserId: number;
//     pdf_file_path: string;
//     pdf_file_name: string;
// }

// update request type
export interface UpdateJobProfileRequest {
  job_profile_id: number;
  department_id?: number;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  certifications?: string;
  carder_amount?: number;
  reporting_job_id?: number;
  status?: string;
  rejection_reason?: string;
  performedByUserId: number;
}

export interface UpdateActiveJobProfileRequest {
  job_profile_id: number;
  carder_amount?: number;
  reporting_job_id?: number;
  performedByUserId: number;
}

export interface ToggleJobProfileRequest {
  job_profile_id: number;
  rejection_reason?: string;
  performedByUserId: number;
}