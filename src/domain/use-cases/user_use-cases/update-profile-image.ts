import { UserRepository } from "../../interfaces/repositories/user-repository";
import { BadRequestError } from "../../../utils/Errors";
import { NotificationService } from "../../services/Notification/notification-service";
import {UpdateProfileImageRequest } from "../../models/user";
import { UpdateProfileImageUseCase } from "../../interfaces/use-cases/user/update-profile-image";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { ImageUploadService } from "../../services/Profile_Image_uploads.ts/Profile_image_uploads";

export class UpdateProfileImage implements UpdateProfileImageUseCase {
    userRepository: UserRepository;
    notificationRepository: NotificationService;
    imageUploadService: ImageUploadService;

    constructor(userRepository: UserRepository, notificationRepository: NotificationService, imageUploadService: ImageUploadService) {
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.imageUploadService = imageUploadService;
    }

    async execute(updateProfileImageRequest: UpdateProfileImageRequest): Promise<{
        success: boolean;
        profilePictureUrl: string;
    }> {
        // Basic validation
        if (!updateProfileImageRequest.userId || !updateProfileImageRequest.performedByUserId) {
            throw new BadRequestError(
                ErrorCodes.E12,
                ErrorMessages.E12,
                true,
                ErrorTypes.DATA
            );
        }

        // Validate file exists
        if (!updateProfileImageRequest.file) {
            throw new BadRequestError(
                ErrorCodes.E12,
                'No profile picture file provided',
                true,
                ErrorTypes.DATA
            );
        }

        // Check if user exists
        const existingUser = await this.userRepository.findUserById(updateProfileImageRequest.userId);
        if (!existingUser) {
            throw new BadRequestError(
                ErrorCodes.E11,
                `User not found`,
                true,
                ErrorTypes.DATA
            );
        }

        // Upload image using the image upload service
        const uploadResult = await this.imageUploadService.uploadProfileImage(
            updateProfileImageRequest.userId, 
            updateProfileImageRequest.file
        );

        // Update profile picture in database
        const updateResult = await this.userRepository.updateProfilePicture(
            updateProfileImageRequest.userId, 
            uploadResult.fileUrl
        );

        if (!updateResult) {
            // If database update fails, clean up the uploaded file
            await this.imageUploadService.deleteProfileImage(uploadResult.fileUrl);
            
            throw new BadRequestError(
                ErrorCodes.E12,
                'Failed to update profile picture in database',
                true,
                ErrorTypes.DATA
            );
        }

        return {
            success: true,
            profilePictureUrl: uploadResult.fileUrl
        };
    }
}