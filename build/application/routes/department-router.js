"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const datasource_1 = require("../../infrastructure/connection/datasource");
const department_entity_1 = require("../../infrastructure/entities/department-entity");
const department_data_source_1 = require("../../data/data-sources/postgresql/department-data-source");
const department_repository_1 = require("../../domain/repositories/department-repository");
const get_all_depts_1 = require("../../domain/use-cases/department_use_cases/get-all-depts");
const update_depts_1 = require("../../domain/use-cases/department_use_cases/update-depts");
const delete_depts_1 = require("../../domain/use-cases/department_use_cases/delete-depts");
const create_depts_1 = require("../../domain/use-cases/department_use_cases/create-depts");
const validation_middleware_1 = require("../middlewares/validation.middleware");
const Department_1 = require("../../validations/Department");
const get_all_list_dept_1 = require("../../domain/use-cases/department_use_cases/get-all-list-dept");
const activity_log_entity_1 = require("../../infrastructure/entities/activity-log-entity");
const activity_log_service_1 = require("../../domain/services/Activity_Logs/activity-log-service");
const activity_log_repository_1 = require("../../domain/repositories/activity-log-repository");
const activity_log_data_source_1 = require("../../data/data-sources/postgresql/activity-log-data-source");
const nodemailer_email_provider_1 = require("../../infrastructure/services/nodemailer-email-provider");
const department_email_service_1 = require("../../domain/services/Email/department-email-service");
const user_entity_1 = require("../../infrastructure/entities/user-entity");
const user_data_source_1 = require("../../data/data-sources/postgresql/user-data-source");
const user_repository_1 = require("../../domain/repositories/user-repository");
const success_codes_1 = __importDefault(require("../../config/success.codes"));
const error_http_status_codes_1 = require("../../config/error.http.status.codes");
const email_service_1 = require("../../domain/services/Email/email-service");
const role_data_source_1 = require("../../data/data-sources/postgresql/role-data-source");
const role_entity_1 = require("../../infrastructure/entities/role-entity");
const job_profile_data_source_1 = require("../../data/data-sources/postgresql/job-profile-data-source");
function DepartmentRouter() {
    const router = express_1.default.Router();
    // Dependency Injection
    const deptRepository = datasource_1.AppDataSource.getRepository(department_entity_1.DepartmentEntity);
    const deptDataSource = new department_data_source_1.DepartmentDataSourceImpl(deptRepository);
    const deptRepositoryImpl = new department_repository_1.DepartmentRepositoryImpl(deptDataSource);
    // Activity log dependency injection
    const activityLogRepository = datasource_1.AppDataSource.getRepository(activity_log_entity_1.ActivityLogEntity);
    const activityLogDataSource = new activity_log_data_source_1.ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new activity_log_repository_1.ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new activity_log_service_1.ActivityLogService(activityLogRepositoryImpl);
    // Email service dependency injection
    const emailProvider = new nodemailer_email_provider_1.NodemailerEmailProvider();
    const departmentEmailService = new department_email_service_1.DepartmentEmailService(emailProvider);
    // User injection
    const userRepository = datasource_1.AppDataSource.getRepository(user_entity_1.UserEntity);
    const userDataSource = new user_data_source_1.PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new user_repository_1.UserRepositoryImpl(userDataSource);
    const jobProfileRepository = new job_profile_data_source_1.JobProfileRepositoryImpl();
    const roleRepository = datasource_1.AppDataSource.getRepository(role_entity_1.RoleEntity);
    const roleDataSource = new role_data_source_1.PostgreSQLRoleDataSource(roleRepository);
    // Email service setup
    const userEmailService = new email_service_1.UserEmailService(emailProvider, jobProfileRepository, roleDataSource);
    // Use Cases
    const getAllDepartments = new get_all_depts_1.GetAllDepartments(deptRepositoryImpl);
    const updateDepartment = new update_depts_1.UpdateDepartment(deptRepositoryImpl, activityLogService, departmentEmailService, userEmailService, userRepositoryImpl, jobProfileRepository);
    const deleteDepartment = new delete_depts_1.DeleteDepartment(deptRepositoryImpl);
    const createDepartment = new create_depts_1.CreateDepartment(deptRepositoryImpl, activityLogService, userRepositoryImpl, departmentEmailService);
    const getDepartmentsWithCounts = new get_all_list_dept_1.GetAllDepartmentsWithCounts(deptRepositoryImpl);
    // Get all departments
    router.get("/", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const departments = yield getAllDepartments.execute();
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: departments,
                count: departments.length
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_RETRIVE_DATA
            });
        }
    }));
    // Get department by ID
    router.get("/:id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        const department_id = parseInt(req.params.id);
        try {
            const department = yield getAllDepartments.executeById(department_id);
            if (department) {
                res.status(200).json({
                    success: true,
                    message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                    data: department
                });
            }
            else {
                res.status(404).json({
                    success: false,
                    message: success_codes_1.default.NOT_FOUND
                });
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_RETRIVE_DATA
            });
        }
    }));
    router.get('/list/all', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const departments = yield getDepartmentsWithCounts.execute();
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: departments,
                count: departments.length
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_RETRIVE_DATA
            });
        }
    }));
    // update department
    router.put("/:id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const updatedDepartment = yield updateDepartment.execute(req.body);
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_UPDATED,
                data: updatedDepartment
            });
        }
        catch (error) {
            if (error.message.includes(success_codes_1.default.DUPLICATE_ENTRY)) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.DUPLICATE).json({
                    success: false,
                    message: error.message || success_codes_1.default.DUPLICATE_ENTRY
                });
            }
            else if (error.message.includes("Invalid department head user ID")) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message || success_codes_1.default.INVALID_ID
                });
            }
            else if (error.message.includes("Department not found")) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: error.message || success_codes_1.default.NOT_FOUND
                });
            }
            else if (error.message.includes("New department head user not found")) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: error.message || success_codes_1.default.NOT_FOUND
                });
            }
            else if (error.message.includes(success_codes_1.default.MISSING_FIELDS)) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message || success_codes_1.default.MISSING_FIELDS
                });
            }
            else if (error.message.includes("Department head is already heading another department")) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message
                });
            }
            else {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                    success: false,
                    message: error.message || success_codes_1.default.FAILD_TO_UPDATE_DATA
                });
            }
            if (error.message.includes(success_codes_1.default.DUPLICATE_ENTRY)) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.DUPLICATE).json({
                    success: false,
                    message: error.message || success_codes_1.default.DUPLICATE_ENTRY
                });
            }
            else if (error.message.includes("Invalid department head user ID")) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message || success_codes_1.default.INVALID_ID
                });
            }
            else if (error.message.includes("Department not found")) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: error.message || success_codes_1.default.NOT_FOUND
                });
            }
            else if (error.message.includes("New department head user not found")) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: error.message || success_codes_1.default.NOT_FOUND
                });
            }
            else if (error.message.includes(success_codes_1.default.MISSING_FIELDS)) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message || success_codes_1.default.MISSING_FIELDS
                });
            }
            else if (error.message.includes("Department head is already heading another department")) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message
                });
            }
            else {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                    success: false,
                    message: error.message || success_codes_1.default.FAILD_TO_UPDATE_DATA
                });
            }
        }
    }));
    // Delete a department
    router.delete("/:id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const department_id = parseInt(req.params.id);
            // validate ID will added lately
            const result = yield deleteDepartment.execute(department_id);
            if (result) {
                res.status(200).json({
                    success: true,
                    message: success_codes_1.default.SUCCESSFULLY_DATA_DELETED
                });
            }
            else {
                res.status(404).json({
                    success: false,
                    message: success_codes_1.default.NOT_FOUND
                });
            }
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_DELETE_DATA
            });
        }
    }));
    // add departments
    router.post("/", (0, validation_middleware_1.validationMiddleware)(Department_1.createDepartmentValidation), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const newDepartment = yield createDepartment.execute(req.body);
            res.status(201).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_ADDED,
                data: newDepartment
            });
        }
        catch (error) {
            if (error.message.includes("already exists")) {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }
            else {
                res.status(400).json({
                    success: false,
                    message: error.message || success_codes_1.default.FAILD_TO_CREATE_DATA
                });
            }
        }
    }));
    return router;
}
exports.default = DepartmentRouter;
