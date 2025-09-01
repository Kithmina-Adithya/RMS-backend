export interface Department {
  department_id: number;
  department_name: string;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateDepartmentRequest {
  department_name: string;
  is_active?: boolean;
  performedByUserId: number;
}

export interface DepartmentResponse {
  department_id: number;
  department_name: string;
  is_active: boolean;
}

export interface UpdateDepartmentRequest {
  department_id: number;
  department_name?: string;
  is_active?: boolean;
  performedByUserId: number;
}