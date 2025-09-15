export interface JobProfile {
  job_profile_id: number;
  job_title: string;
  department_id: number;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  approved_by?: number;
  is_approved: boolean;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
  pdf_file_path?: string;
  pdf_file_name?: string;
  cloudinary_public_id?: string;
}

export interface CreateJobProfileRequest {
  job_title: string;
  department_id: number;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  approved_by?: number;
  is_approved?: boolean | false;
  performedByUserId: number;
  is_active?: boolean | true;
  pdf_file_path?: string;
  pdf_file_name?: string;
  cloudinary_public_id?: string;
}

export interface JobProfileResponse {
  job_profile_id: number;
  job_title: string;
  department_id: number;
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
  pdf_file_path?: string;
  pdf_file_name?: string;
  cloudinary_public_id?: string;
}

export interface ApproveJobProfileRequest {
  job_profile_id: number;
  performedByUserId: number;
  is_approved: boolean;
}

export interface ToggleStatusJobProfileRequest {
  job_profile_id: number; 
  is_active: boolean;
  performedByUserId: number;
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
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  approved_by?: number;
  is_approved?: boolean | false;
  performedByUserId: number;
  is_active?: boolean | true;
}