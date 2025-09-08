import express from "express";
import { Request, Response } from "express";
import { CreateUser } from "../../domain/use-cases/user_use-cases/create-user";
import { UpdateUser } from "../../domain/use-cases/user_use-cases/update-user";
import { GetAllUsers } from "../../domain/use-cases/user_use-cases/get-all-users";
import { GetUser } from "../../domain/use-cases/user_use-cases/get-user";
import { DeleteUser } from "../../domain/use-cases/user_use-cases/delete-user";
import { UserRepositoryImpl } from "../../domain/repositories/user-repository";
import { PostgreSQLUserDataSource } from "../../data/data-sources/postgresql/user-data-source";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { AppDataSource } from "../../infrastructure/connection/datasource";
import { validationMiddleware } from "../middlewares/validation.middleware";
import { createUserValidation, deleteUserValidation, updateUserValidation } from "../../validations/User";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";
import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import { ActivityLogService } from "../../domain/services/activity-log-service";
import { EmailService } from "../../domain/services/email-service";
import { NodemailerEmailProvider } from "../../infrastructure/services/nodemailer-email-provider"; 
import { JobProfileRepositoryImpl } from "../../data/data-sources/postgresql/job-profile-data-source";
import { RoleEntity } from "../../infrastructure/entities/role-entity";
import { PostgreSQLRoleDataSource } from "../../data/data-sources/postgresql/role-data-source";
import { upload } from "../../infrastructure/services/multer";
import { cloudinary } from "../../infrastructure/connection/cloudinary";
import fs from 'fs';

export default function UserRouter() {
  const router = express.Router();

  // Get repository instance
  // Dependency Injection Pattern
  const userRepository = AppDataSource.getRepository(UserEntity);
  const userDataSource = new PostgreSQLUserDataSource(userRepository);
  const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

  // Activity Log setup
  const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
  const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
  const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
  const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

  const jobProfileRepository = new JobProfileRepositoryImpl();
  const roleRepository = AppDataSource.getRepository(RoleEntity);
  const roleDataSource = new PostgreSQLRoleDataSource(roleRepository);

  // Email service setup
  const emailProvider = new NodemailerEmailProvider();
  const emailService = new EmailService(emailProvider, jobProfileRepository, roleDataSource);

  // Use cases
  // creating the objects for creating the user
  const createUserUseCase = new CreateUser(userRepositoryImpl, activityLogService, emailService);
  const getAllUsersUseCase = new GetAllUsers(userRepositoryImpl);
  const deleteUserUseCase = new DeleteUser(userRepositoryImpl);
  const updateUserUseCase = new UpdateUser(userRepositoryImpl, activityLogService, emailService);
  const getUserUseCase = new GetUser(userRepositoryImpl);

  // POST /api/users - Create a new user
  router.post(
    "/",
    validationMiddleware(createUserValidation),
    async (req: Request, res: Response) => {
      try {
        const user = await createUserUseCase.execute(req.body);
        // Remove password from response
        const { password, ...userResponse } = user;
        
        res.status(201).json({
          success: true,
          message: "User created successfully",
          data: userResponse
        });
      } catch (error: any) {
        // handle duplicate ID error specifically
        if (error.message.includes("already exists")) {
          return res.status(409).json({
            success: false,
            message: error.message,
            code: "DUPLICATE_ID"
          });
        }
        
        res.status(400).json({
          success: false,
          message: error.message || "Failed to create user"
        });
      }
    }
  );

  // update User PUT - /api/users/:id
  router.put("/:id", validationMiddleware(updateUserValidation), async (req: Request, res: Response) => {
    try {
      const user = await updateUserUseCase.execute(req.body);

      // Remove password from response
      const { password, ...userResponse } = user

      res.status(200).json({
        success: true,
        message: "User updated successfully",
        data: userResponse
      });
    } catch (error: any) {
      if (error.message.includes("not found")) {
          res.status(404).json({
              success: false,
              message: error.message
          });
      } else {
          res.status(400).json({
              success: false,
              message: error.message
          });
      }
    }
  });

  // GET /api/users - Get all users
  router.get("/", async (req: Request, res: Response) => {
    try {
      const users = await getAllUsersUseCase.execute();

      // Map to response format excluding password and including role/job profile names
      const userResponses = users.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        profile_picture_url: user.profile_picture_url,
        is_active: user.is_active,
        role_id: user.role_id,
        role_name: user.role_name,
        job_profile_id: user.job_profile_id,
        job_profile_name: user.job_profile_name,
        department_name: user.department_name
      }));

      res.status(200).json({
        success: true,
        message: "Users retrieved successfully",
        data: userResponses,
        count: userResponses.length
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || "Failed to retrieve users"
      });
    }
  });

  // GET /api/user/:id - Get user details by giving the id
  router.get("/:id", async (req: Request, res: Response) => {
    try {
      const user = await getUserUseCase.execute(parseInt(req.params.id));
      
      if (user) {
        res.status(200).json({
          success: true,
          message: "User retrieved successfully",
          data: user
        });
      } else {
        res.status(404).json({
          success: false,
          message: "User not found"
        });
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || "Failed to retrieve user"
      });
    }
  });

  // DELETE /api/users/:id - Delete a user
  router.delete("/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      // Validate ID
      const { error } = deleteUserValidation.validate({ id });
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      const result = await deleteUserUseCase.execute(id);
      
      if (result) {
        res.status(200).json({
          success: true,
          message: "User deleted successfully"
        });
      } else {
        res.status(404).json({
          success: false,
          message: "User not found"
        });
      }
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || "Failed to delete user"
      });
    }
  });

  router.post('/:id/profileUpload', upload.single('profilePicture'), async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.id);

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded"
        });
      }

      // Check if user exists
      const userExists = await userRepositoryImpl.existsById(userId);
      if (!userExists) {
        // Clean up uploaded file
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }

      // Get file extension
      const fileExtension = req.file.originalname.split('.').pop();
      const customFileName = `user_${userId}_profile.${fileExtension}`;

      // Upload to cloudinary with custom filename
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'profilePictures',
        public_id: `profile_pictures/user_${userId}_profile`,
        overwrite: true,
        resource_type: "auto"
      });

      // Update user's profile_picture_url in database
      await userRepositoryImpl.update(userId, { 
        id: userId,
        profile_picture_url: result.secure_url,
        performedByUserId: userId 
      });

      // Clean up temporary file
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      res.status(200).json({
        success: true,
        message: "Profile picture uploaded and updated successfully",
        data: {
          url: result.secure_url,
          public_id: result.public_id
        }
      });
    } catch (error: any) {
      // Clean up temporary file in case of error
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      res.status(500).json({
        success: false,
        message: error.message || "Failed to upload profile picture"
      });
    }
  });

  return router;
}