import { LoginRequest, LoginResponse } from '../../../models/auth';

export interface LoginUseCase {
  execute(loginData: LoginRequest): Promise<LoginResponse>;
}