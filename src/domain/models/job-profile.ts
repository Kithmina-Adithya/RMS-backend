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
  is_approved?: boolean;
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
  created_at: Date;
  updated_at: Date;
}