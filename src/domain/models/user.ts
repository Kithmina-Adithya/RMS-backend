import { expression } from "joi";

export interface User {
  id: number;
  name: string;
  email: string;
  profile_picture_url?: string;
  password: string;
  is_active: boolean;                
  role_id?: number;
  role_name?: string;
  isSelector?: boolean;
  isInterviewer?: boolean;
  job_profile_id?: number;
  job_profile_name?: string;
  department_id?: number;
  department_name?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateUserRequest {
  id: number;
  name: string;
  email: string;
  password: string;                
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
  profile_picture_url?: string;      
  is_active: boolean;                
  role_id?: number;
  role_name?: string;
  job_profile_id?: number;
  job_profile_name?: string;
  department_id?: number;
  department_name?: string;
}

export interface UpdateUserRequest {
  id: number;
  name?: string;
  email?: string;
  password?: string;
  profile_picture_url?: string;
  is_active?: boolean;
  role_id?: number;
  job_profile_id?: number;
  performedByUserId: number;
}

export interface UpdatePasswordRequest {
  userId: number;
  newPassword: string;
  currentPassword: string;
  confirmPassword: string;
}

export interface UpdateProfileImageRequest {
  userId: number;
  performedByUserId: number;
  file: Express.Multer.File;
}

export interface UploadResult {
  filePath: string;
  fileName: string;
  fileUrl: string;
}