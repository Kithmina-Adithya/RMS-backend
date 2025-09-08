export interface Department {
  department_id: number;
  department_name: string;
  is_active: boolean;
  department_head_id?: number | null;
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateDepartmentRequest {
  department_name: string;
  is_active?: boolean;
  department_head_id?: number;
  performedByUserId: number;
}

export interface DepartmentResponse {
  department_id: number;
  department_name: string;
  is_active: boolean;
  department_head_id?: number | null;
  department_head_name?: string;
}

export interface DepartmentListResponse {
  department_id: number;
  department_name: string;
  department_head_name?: string;
  job_profiles_count: number;
  users_count: number;
  is_active: boolean;
}

export interface UpdateDepartmentRequest {
  department_id: number;
  department_name?: string;
  is_active?: boolean;
  department_head_id?: number | null;
  performedByUserId: number;
}