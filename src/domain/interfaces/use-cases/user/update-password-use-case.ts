import { UpdatePasswordRequest } from "../../../models/user";

export interface UpdatePasswordUseCase {
    execute(request: UpdatePasswordRequest): Promise<boolean>;
}