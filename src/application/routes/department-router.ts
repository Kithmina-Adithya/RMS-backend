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
import { SuccessHttpStatusCode } from "../../config/success.http.status.codes";
import successCodes from "../../config/success.codes";
import { ErrorHttpStatusCode } from "../../config/error.http.status.codes";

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
            res.status(SuccessHttpStatusCode.OK).json({
                status: SuccessHttpStatusCode.OK,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: departments,
                count: departments.length
            });
        } catch (error: any) {
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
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
                res.status(SuccessHttpStatusCode.OK).json({
                    status: SuccessHttpStatusCode.OK,
                    message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                    data: department
                });
            } else {
                res.status(ErrorHttpStatusCode.NOT_FOUND).json({
                    status: ErrorHttpStatusCode.NOT_FOUND,
                    message: successCodes.NOT_FOUND
                });
            }
        } catch (error: any) {
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: error.message || successCodes.FAILD_TO_RETRIVE_DATA
            });
        }
    });

    router.get('/list/all', async (req: Request, res: Response) => {
        try {
            const departments = await getDepartmentsWithCounts.execute();
            res.status(SuccessHttpStatusCode.OK).json({
                status: SuccessHttpStatusCode.OK,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: departments,
                count: departments.length
            });
        } catch (error: any) {
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: error.message || successCodes.FAILD_TO_RETRIVE_DATA
            });
        }
    });

    // update department
    router.put("/:id", async (req: Request, res: Response) => {
        try {
            const updatedDepartment = await updateDepartment.execute(req.body);

            if (updatedDepartment) {
                res.status(SuccessHttpStatusCode.OK).json({
                    status: SuccessHttpStatusCode.OK,
                    message: successCodes.SUCCESSFULLY_DATA_UPDATED,
                    data: updatedDepartment
                });
            } else {
                res.status(ErrorHttpStatusCode.NOT_FOUND).json({
                    status: ErrorHttpStatusCode.NOT_FOUND,
                    message: successCodes.NOT_FOUND
                });
            }
        } catch (error: any) {
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: error.message || successCodes.FAILD_TO_RETRIVE_DATA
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
                res.status(SuccessHttpStatusCode.OK).json({
                    status: SuccessHttpStatusCode.OK,
                    message: successCodes.SUCCESSFULLY_DATA_DELETED
                });
            } else {
                res.status(ErrorHttpStatusCode.NOT_FOUND).json({
                    status: ErrorHttpStatusCode.NOT_FOUND,
                    message: successCodes.NOT_FOUND
                });
            }

        } catch (error: any) {
            res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                status: ErrorHttpStatusCode.BAD_REQUEST,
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
            res.status(SuccessHttpStatusCode.CREATED).json({
                status: SuccessHttpStatusCode.CREATED,
                message: successCodes.SUCCESSFULLY_DATA_ADDED,
                data: newDepartment
            });
        } catch (error: any) {
            if (error.message.includes("already exists")) {
                return res.status(ErrorHttpStatusCode.DUPLICATE).json({
                    status: ErrorHttpStatusCode.DUPLICATE,
                    message: error.message
                });
            } else {
                res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    status: ErrorHttpStatusCode.BAD_REQUEST,
                    message: error.message || successCodes.FAILD_TO_CREATE_DATA
                });
            }
        }
    });

    return router;
}