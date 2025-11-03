import path from 'path';
import fs from 'fs/promises';
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { UploadResult } from '../../models/user';

export class ImageUploadService {
  private uploadsDir: string;
  private baseUrl: string;

  constructor(uploadsDir?: string, baseUrl?: string) {
    // Default uploads directory
    this.uploadsDir = uploadsDir || path.join(__dirname, '../../../uploads/profile-pictures');
    // Base URL for accessing uploaded files (e.g., http://localhost:4000/uploads)
    this.baseUrl = baseUrl || process.env.BASE_URL || 'http://localhost:4001';
    
    // Ensure uploads directory exists
    this.ensureUploadsDirExists();
  }

  private async ensureUploadsDirExists(): Promise<void> {
    try {
      await fs.access(this.uploadsDir);
    } catch {
      await fs.mkdir(this.uploadsDir, { recursive: true });
    }
  }

  // Upload profile image
  async uploadProfileImage(userId: number, file: Express.Multer.File): Promise<UploadResult> {
    if (!file) {
      throw new BadRequestError(
        ErrorCodes.E12,
        'No file provided',
        true,
        ErrorTypes.DATA
      );
    }

    // Validate file type
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestError(
        ErrorCodes.E12,
        'Only image files are allowed',
        true,
        ErrorTypes.DATA
      );
    }

    try {
      // Generate new filename based on userId
      const fileExtension = path.extname(file.originalname);
      const newFileName = `user-${userId}-${Date.now()}${fileExtension}`;
      const newFilePath = path.join(this.uploadsDir, newFileName);

      // Move file from temp location to permanent location
      await fs.rename(file.path, newFilePath);

      // Delete old profile picture if exists
      await this.deleteOldProfilePicture(userId, newFileName);

      // Generate URL for accessing the file
      const fileUrl = `${this.baseUrl}/uploads/profile-pictures/${newFileName}`;

      return {
        filePath: newFilePath,
        fileName: newFileName,
        fileUrl: fileUrl
      };
    } catch (error: any) {
      // Clean up the uploaded file if something went wrong
      try {
        await fs.unlink(file.path);
      } catch (unlinkError) {
        console.error('Failed to clean up file:', unlinkError);
      }

      throw new BadRequestError(
        ErrorCodes.E12,
        `Failed to upload profile image: ${error.message}`,
        true,
        ErrorTypes.DATA
      );
    }
  }

  // Delete old profile picture except the current one
  private async deleteOldProfilePicture(userId: number, currentFileName: string): Promise<void> {
    try {
      const files = await fs.readdir(this.uploadsDir);
      const userPattern = new RegExp(`^user-${userId}-\\d+\\.`);

      for (const file of files) {
        if (userPattern.test(file) && file !== currentFileName) {
          const filePath = path.join(this.uploadsDir, file);
          await fs.unlink(filePath);
          console.log(`Deleted old profile picture: ${file}`);
        }
      }
    } catch (error) {
      console.error('Failed to delete old profile pictures:', error);
      // Don't throw error, just log it
    }
  }

  // Delete profile image by URL
  async deleteProfileImage(fileUrl: string): Promise<void> {
    try {
      // Extract filename from URL if needed
      const fileName = fileUrl.includes('/') 
        ? path.basename(fileUrl) 
        : fileUrl;

      const filePath = path.join(this.uploadsDir, fileName);
      
      // Check if file exists
      try {
        await fs.access(filePath);
        await fs.unlink(filePath);
        console.log(`Deleted profile picture: ${fileName}`);
      } catch {
        // File doesn't exist, ignore
        console.log(`File not found: ${fileName}`);
      }
    } catch (error) {
      console.error('Failed to delete profile image:', error);
      // Don't throw error for deletion failures
    }
  }

  // Helper to get file path from URL
  getFilePathFromUrl(fileUrl: string): string {
    const fileName = path.basename(fileUrl);
    return path.join(this.uploadsDir, fileName);
  }
}