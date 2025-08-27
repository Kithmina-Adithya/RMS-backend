export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  profile_picture_url?: string;
  password: string;
  is_active: boolean;                
  role_id?: number;
  job_profile_id?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateUserRequest {
  id: number;
  name: string;
  email: string;
  password: string;
  phone?: string;                   
  profile_picture_url?: string;    
  is_active?: boolean;              
  role_id?: number;
  job_profile_id?: number;
  performedByUserId: number;
}

export interface UserResponse {
  id: number;
  name: string;
  email: string;
  phone?: string;                    
  profile_picture_url?: string;      
  is_active: boolean;                
  role_id?: number;
  job_profile_id?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateUserRequest {
  id: number;
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  profile_picture_url?: string;
  is_active?: boolean;
  role_id?: number;
  job_profile_id?: number;
  performedByUserId: number;
}