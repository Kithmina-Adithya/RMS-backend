import express from 'express';
import { Request, Response} from "express"
import { GetAllRoles } from '../../domain/use-cases/role_use-cases/get-all-roles';
import { RoleRepositoryImpl } from '../../domain/interfaces/repositories/role-repository';
import { PostgreSQLRoleDataSource } from '../../data/data-sources/postgresql/role-data-source';
import { RoleEntity } from '../../infrastructure/entities/role-entity';
import { AppDataSource } from '../../infrastructure/connection/datasource';
import { SuccessHttpStatusCode } from '../../config/success.http.status.codes';
import successCodes from '../../config/success.codes';
import { ErrorHttpStatusCode } from '../../config/error.http.status.codes';

export default function RoleRouter() {
    const router = express.Router();

    // Get repository instance
    // Dependency Injection Pattern
    const roleRepository = AppDataSource.getRepository(RoleEntity);
    const roleDataSource = new PostgreSQLRoleDataSource(roleRepository);
    const roleRepositoryImpl = new RoleRepositoryImpl(roleDataSource);

    // Use cases
    const getAllRolesUseCase = new GetAllRoles(roleRepositoryImpl);

    // GET /api/roles - GET all roles
    router.get("/", async (req: Request, res: Response) => {
        try {
      const roles = await getAllRolesUseCase.execute();
      res.status(SuccessHttpStatusCode.OK).json({
        status: SuccessHttpStatusCode.OK,
        message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
        data: roles,
        count: roles.length
      });
    } catch (error: any) {
      res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
        status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || successCodes.FAILD_TO_RETRIVE_DATA
      });
    }
    });

    // Optional: GET /api/roles/active - Get only active roles
    router.get("/active", async (req: Request, res: Response) => {
        try {
        const allRoles = await getAllRolesUseCase.execute();
        const activeRoles = allRoles.filter(role => role.is_active);

        res.status(SuccessHttpStatusCode.OK).json({
            status: SuccessHttpStatusCode.OK,
            message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
            data: activeRoles,
            count: activeRoles.length
        });
        } catch (error: any) {
        res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
            status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
            message: error.message || successCodes.FAILD_TO_RETRIVE_DATA
        });
        }
    });

    return router;
}