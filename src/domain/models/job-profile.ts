export interface JobProfile {
  job_profile_id: number;
  job_title: string;
  department_id: number;
  designation: string;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  approved_by?: number;
  is_approved: boolean;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateJobProfileRequest {
  job_title: string;
  department_id: number;
  designation: string;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  approved_by?: number;
  is_approved?: boolean | false;
  performedByUserId: number;
  is_active?: boolean | true;
}

export interface JobProfileResponse {
  job_profile_id: number;
  job_title: string;
  department_id: number;
  designation: string;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  approved_by?: number;
  is_approved: boolean;
  is_active: boolean;
  department_name?: string;
  created_at: Date;
  updated_at: Date;
}

export interface ApproveJobProfileRequest {
  job_profile_id: number;
  performedByUserId: number;
  is_approved: boolean;
}

export interface CreateJobProfileWithPdfRequest {
    job_profile_title: string;
    department_id: number;
    performedByUserId: number;
    pdf_file_path: string;
    pdf_file_name: string;
}

// update request type
export interface UpdateJobProfileRequest {
  job_profile_id: number;
  job_title?: string;
  department_id?: number;
  designation?: string;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  approved_by?: number;
  is_approved?: boolean | false;
  performedByUserId: number;
  is_active?: boolean | true;
}