import express from "express";
import { Request, Response } from "express";
import { CreateUser } from "../../domain/use-cases/user_use-cases/create-user";
import { UpdateUser } from "../../domain/use-cases/user_use-cases/update-user";
import { GetAllUsers } from "../../domain/use-cases/user_use-cases/get-all-users";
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

  // Use cases
  // creating the objects for creating the user
  const createUserUseCase = new CreateUser(userRepositoryImpl, activityLogService);
  const getAllUsersUseCase = new GetAllUsers(userRepositoryImpl);
  const deleteUserUseCase = new DeleteUser(userRepositoryImpl);
  const updateUserUseCase = new UpdateUser(userRepositoryImpl, activityLogService);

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
      res.status(200).json({
        success: true,
        message: "Users retrieved successfully",
        data: users,
        count: users.length
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || "Failed to retrieve users"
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
  return router;
}