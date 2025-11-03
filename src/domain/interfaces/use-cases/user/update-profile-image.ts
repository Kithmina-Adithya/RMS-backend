import { UpdateProfileImageRequest } from "../../../models/user";

export interface UpdateProfileImageUseCase {
    execute(request: UpdateProfileImageRequest): Promise<{ success: boolean; profilePictureUrl: string; }>;
}