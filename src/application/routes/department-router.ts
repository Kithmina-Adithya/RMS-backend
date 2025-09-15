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
import { ActivityLogService } from "../../domain/services/Activity_Logs/activity-log-service";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSource } from "../../data/interfaces/activity-log-datasource";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";
import { NodemailerEmailProvider } from "../../infrastructure/services/nodemailer-email-provider";
import { DepartmentEmailService } from "../../domain/services/Email/department-email-service";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { PostgreSQLUserDataSource } from "../../data/data-sources/postgresql/user-data-source";
import { UserRepositoryImpl } from "../../domain/repositories/user-repository";
import { SuccessHttpStatusCode } from "../../config/success.http.status.codes";
import successCodes from "../../config/success.codes";
import { ErrorHttpStatusCode } from "../../config/error.http.status.codes";
import { UserEmailService } from "../../domain/services/Email/email-service";
import { PostgreSQLRoleDataSource } from "../../data/data-sources/postgresql/role-data-source";
import { RoleEntity } from "../../infrastructure/entities/role-entity";
import { JobProfileRepositoryImpl } from "../../data/data-sources/postgresql/job-profile-data-source";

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
    const departmentEmailService = new DepartmentEmailService(emailProvider);

    // User injection
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

    const jobProfileRepository = new JobProfileRepositoryImpl();
    const roleRepository = AppDataSource.getRepository(RoleEntity);
    const roleDataSource = new PostgreSQLRoleDataSource(roleRepository);

    // Email service setup
    const userEmailService = new UserEmailService(emailProvider, jobProfileRepository, roleDataSource);

    // Use Cases
    const getAllDepartments =  new GetAllDepartments(deptRepositoryImpl);
    const updateDepartment = new UpdateDepartment(deptRepositoryImpl, activityLogService, departmentEmailService, userEmailService, userRepositoryImpl, jobProfileRepository);
    const deleteDepartment = new DeleteDepartment(deptRepositoryImpl);
    const createDepartment = new CreateDepartment(deptRepositoryImpl, activityLogService, userRepositoryImpl, departmentEmailService);
    const getDepartmentsWithCounts = new GetAllDepartmentsWithCounts(deptRepositoryImpl);

    // Get all departments
    router.get("/", async (req: Request, res: Response) => {
        try {
            const departments = await getAllDepartments.execute();
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: departments,
                count: departments.length
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || successCodes.FAILD_TO_RETRIVE_DATA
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
                    message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                    data: department
                });
            } else {
                res.status(404).json({
                    success: false,
                    message: successCodes.NOT_FOUND
                });
            }
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || successCodes.FAILD_TO_RETRIVE_DATA
            });
        }
    });

    router.get('/list/all', async (req: Request, res: Response) => {
        try {
            const departments = await getDepartmentsWithCounts.execute();
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: departments,
                count: departments.length
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || successCodes.FAILD_TO_RETRIVE_DATA
            });
        }
    });

    // update department
    router.put("/:id", async (req: Request, res: Response) => {
        try {
            const updatedDepartment = await updateDepartment.execute(req.body);

            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_UPDATED,
                data: updatedDepartment
            });

        } catch (error: any) {
            if(error.message.includes(successCodes.DUPLICATE_ENTRY)){
                return res.status(ErrorHttpStatusCode.DUPLICATE).json({
                    success: false,
                    message: error.message || successCodes.DUPLICATE_ENTRY
                });
            } else if (error.message.includes("Invalid department head user ID")) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message || successCodes.INVALID_ID
                });
            } else if (error.message.includes("Department not found")) {
                return res.status(ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: error.message || successCodes.NOT_FOUND
                });
            } else if(error.message.includes("New department head user not found")) {
                return res.status(ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: error.message || successCodes.NOT_FOUND
                });
            } else if (error.message.includes(successCodes.MISSING_FIELDS)) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message || successCodes.MISSING_FIELDS
                });
            } else if (error.message.includes("Department head is already heading another department")) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message
                });
            } else {
                return res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                    success: false,
                    message: error.message || successCodes.FAILD_TO_UPDATE_DATA
                });
            }if(error.message.includes(successCodes.DUPLICATE_ENTRY)){
                return res.status(ErrorHttpStatusCode.DUPLICATE).json({
                    success: false,
                    message: error.message || successCodes.DUPLICATE_ENTRY
                });
            } else if (error.message.includes("Invalid department head user ID")) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message || successCodes.INVALID_ID
                });
            } else if (error.message.includes("Department not found")) {
                return res.status(ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: error.message || successCodes.NOT_FOUND
                });
            } else if(error.message.includes("New department head user not found")) {
                return res.status(ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: error.message || successCodes.NOT_FOUND
                });
            } else if (error.message.includes(successCodes.MISSING_FIELDS)) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message || successCodes.MISSING_FIELDS
                });
            } else if (error.message.includes("Department head is already heading another department")) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message
                });
            } else {
                return res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                    success: false,
                    message: error.message || successCodes.FAILD_TO_UPDATE_DATA
                });
            }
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
                    message: successCodes.SUCCESSFULLY_DATA_DELETED
                });
            } else {
                res.status(404).json({
                    success: false,
                    message: successCodes.NOT_FOUND
                });
            }

        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message || successCodes.FAILD_TO_DELETE_DATA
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
                message: successCodes.SUCCESSFULLY_DATA_ADDED,
                data: newDepartment
            });
        } catch (error: any) {
            if (error.message.includes("already exists")) {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            } else {
                res.status(400).json({
                    success: false,
                    message: error.message || successCodes.FAILD_TO_CREATE_DATA
                });
            }
        }
    });

    return router;
}