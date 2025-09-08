import express, { Request, Response } from "express";
import { CreateDepartmentRequest, UpdateDepartmentRequest } from "../../domain/models/department";
import { AppDataSource } from "../../infrastructure/connection/datasource";
import { DepartmentEntity } from "../../infrastructure/entities/department-entity";
import { DepartmentDataSourceImpl } from "../../data/data-sources/postgresql/department-data-source";
import { DepartmentRepositoryImpl } from "../../domain/repositories/department-repository";
import { GetAllDepartments } from "../../domain/use-cases/department_use_cases/get-all-depts";
import { UpdateDepartment } from "../../domain/use-cases/department_use_cases/update-depts";
import { DeleteDepartment } from "../../domain/use-cases/department_use_cases/delete-depts";
import { CreateDepartment } from "../../domain/use-cases/department_use_cases/create-depts";
import { validationMiddleware } from "../middlewares/validation.middleware";
import { createDepartmentValidation } from "../../validations/Department";
import { GetAllDepartmentsWithCounts } from "../../domain/use-cases/department_use_cases/get-all-list-dept";
import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import { ActivityLogService } from "../../domain/services/activity-log-service";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSource } from "../../data/interfaces/activity-log-datasource";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";
import { NodemailerEmailProvider } from "../../infrastructure/services/nodemailer-email-provider";
import { DepartmentEmailService } from "../../domain/services/department-email-service";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { PostgreSQLUserDataSource } from "../../data/data-sources/postgresql/user-data-source";
import { UserRepositoryImpl } from "../../domain/repositories/user-repository";

export default function DepartmentRouter(){
    const router = express.Router();

    // Dependency Injection
    const deptRepository = AppDataSource.getRepository(DepartmentEntity);
    const deptDataSource = new DepartmentDataSourceImpl(deptRepository);
    const deptRepositoryImpl = new DepartmentRepositoryImpl(deptDataSource);

    // Activity log dependency injection
    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    // Email service dependency injection
    const emailProvider = new NodemailerEmailProvider();
    const emailService = new DepartmentEmailService(emailProvider);

    // User injection
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

    // Use Cases
    const getAllDepartments =  new GetAllDepartments(deptRepositoryImpl);
    const updateDepartment = new UpdateDepartment(deptRepositoryImpl, activityLogService, emailService, userRepositoryImpl);
    const deleteDepartment = new DeleteDepartment(deptRepositoryImpl);
    const createDepartment = new CreateDepartment(deptRepositoryImpl, activityLogService, userRepositoryImpl, emailService);
    const getDepartmentsWithCounts = new GetAllDepartmentsWithCounts(deptRepositoryImpl);

    // Get all departments
    router.get("/", async (req: Request, res: Response) => {
        try {
            const departments = await getAllDepartments.execute();
            res.status(200).json({
                success: true,
                message: "Departments retrieved successfully",
                data: departments,
                count: departments.length
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || "Failed to retrieve departments"
            });
        }
    });

    // Get department by ID
    router.get("/:id", async (req: Request, res: Response) => {
        const department_id = parseInt(req.params.id);
        try {
            const department = await getAllDepartments.executeById(department_id);
            if (department) {
                res.status(200).json({
                    success: true,
                    message: "Department retrieved successfully",
                    data: department
                });
            } else {
                res.status(404).json({
                    success: false,
                    message: "Department not found"
                });
            }
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || "Failed to retrieve department"
            });
        }
    });

    router.get('/list/all', async (req: Request, res: Response) => {
        try {
            const departments = await getDepartmentsWithCounts.execute();
            res.status(200).json({
                success: true,
                message: "Departments retrieved successfully",
                data: departments,
                count: departments.length
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || "Failed to retrieve departments"
            });
        }
    });

    // update department
    router.put("/:id", async (req: Request, res: Response) => {
        try {
            const updatedDepartment = await updateDepartment.execute(req.body);

            if (updatedDepartment) {
                res.status(200).json({
                    success: true,
                    message: "Department updated successfully",
                    data: updatedDepartment
                });
            } else {
                res.status(404).json({
                    success: false,
                    message: "Department not found"
                });
            }
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || "Failed to update department"
            });
        }
    });

    // Delete a department
    router.delete("/:id", async (req: Request, res: Response) => {
        try {
            const department_id = parseInt(req.params.id);

            // validate ID will added lately

            const result = await deleteDepartment.execute(department_id);
            if (result) {
                res.status(200).json({
                    success: true,
                    message: "Department deleted successfully"
                });
            } else {
                res.status(404).json({
                    success: false,
                    message: "Department not found"
                });
            }

        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message || "Failed to delete department"
            });
        }
    });

    // add departments
    router.post("/", 
        validationMiddleware(createDepartmentValidation), 
        async (req: Request, res: Response) => {
        try {
            const newDepartment = await createDepartment.execute(req.body);
            res.status(201).json({
                success: true,
                message: "Department created successfully",
                data: newDepartment
            });
        } catch (error: any) {
            if (error.message.includes("already exists")) {
                return res.status(409).json({
                    success: false,
                    message: error.message,
                    code: "DUPLICATE_ID"
                });
            } else {
                res.status(400).json({
                    success: false,
                    message: error.message || "Failed to create department"
                });
            }
        }
    });

    return router;
}