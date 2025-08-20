export interface Role {
  role_id: number;
  role_name: string;
  is_active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRoleRequest {
  role_name: string;
  is_active?: boolean;
}

export interface RoleResponse {
  role_id: number;
  role_name: string;
  is_active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateRoleRequest {
  role_name?: string;
  is_active?: boolean;
}