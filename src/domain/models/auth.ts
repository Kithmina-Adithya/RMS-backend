import { Feature } from "./feature";
import { ExceptionHandler } from "winston";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
 user: {
    id: number;
    name: string;
    email: string;
    phone?: string;
    profile_picture_url?: string;
    role_id?: number;
    is_active: boolean;
    role: {
      role_id: number;
      features: Feature[];
    }
  };
  token: string;
  expiresIn: string;
}

export interface TokenPayload {
    userId: number;
    email: string;
    roleId?: number;
    features: string[];
}