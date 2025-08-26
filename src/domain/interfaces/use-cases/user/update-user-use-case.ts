import { User, UpdateUserRequest } from "../../../models/user";

export interface UpdateUserUseCase {
    execute(request: UpdateUserRequest): Promise<User>;
}