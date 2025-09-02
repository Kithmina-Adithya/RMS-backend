export interface Department {
  department_id: number;
  department_name: string;
  is_active: boolean;
  department_head_id?: number;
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
  department_head_id?: number;
  department_head_name?: string;
}

export interface UpdateDepartmentRequest {
  department_id: number;
  department_name?: string;
  is_active?: boolean;
  department_head_id?: number;
  performedByUserId: number;
}