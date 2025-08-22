import { User, CreateUserRequest } from "../../../../models/user";

export interface CreateUserUseCase {
  execute(user: CreateUserRequest): Promise<User>;
}