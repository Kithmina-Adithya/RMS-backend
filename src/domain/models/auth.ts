export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
 user: {
    id: number;
    name: string;
    email: string;
    profile_picture_url?: string;
    role_id?: number;
    department_id?: number;
    department_name?: string;
    is_active: boolean;
    job_profile_id?: number | null;
    feature_ids: string[];
    isSelector: boolean;
    isInterviewer: boolean;
  };
  token: string;
  expiresIn: string;
}

export interface TokenPayload {
    userId: number;
    email: string;
    roleId?: number;
    job_profile_id?: number;
    features: string[];
    isSelector: boolean;
    isInterviewer: boolean;
}