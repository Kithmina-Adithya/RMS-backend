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
const job_profile_data_source_1 = require("../../data/data-sources/postgresql/job-profile-data-source");
const get_all_job_profile_1 = require("../../domain/use-cases/job_profile_use_case/get-all-job-profile");
const validation_middleware_1 = require("../middlewares/validation.middleware");
const JobProfiles_1 = require("../../validations/JobProfiles");
const create_job_profile_1 = require("../../domain/use-cases/job_profile_use_case/create-job-profile");
const activity_log_service_1 = require("../../domain/services/Activity_Logs/activity-log-service");
const activity_log_repository_1 = require("../../domain/repositories/activity-log-repository");
const activity_log_data_source_1 = require("../../data/data-sources/postgresql/activity-log-data-source");
const datasource_1 = require("../../infrastructure/connection/datasource");
const activity_log_entity_1 = require("../../infrastructure/entities/activity-log-entity");
const department_repository_1 = require("../../domain/repositories/department-repository");
const department_data_source_1 = require("../../data/data-sources/postgresql/department-data-source");
const department_entity_1 = require("../../infrastructure/entities/department-entity");
const user_entity_1 = require("../../infrastructure/entities/user-entity");
const user_data_source_1 = require("../../data/data-sources/postgresql/user-data-source");
const user_repository_1 = require("../../domain/repositories/user-repository");
const success_codes_1 = __importDefault(require("../../config/success.codes"));
// AI modal Imports
const extract_jp_pdf_1 = require("../../domain/use-cases/AI_use_case/extract_jp_pdf");
const multer_PDF_1 = require("../../infrastructure/services/multer_PDF");
const feature_repository_1 = require("../../domain/repositories/feature-repository");
const feature_data_source_1 = require("../../data/data-sources/postgresql/feature-data-source");
const update_job_profile_1 = require("../../domain/use-cases/job_profile_use_case/update-job-profile");
const toggle_job_profile_1 = require("../../domain/use-cases/job_profile_use_case/toggle-job-profile");
const approve_job_profile_1 = require("../../domain/use-cases/job_profile_use_case/approve-job-profile");
const delete_job_profile_1 = require("../../domain/use-cases/job_profile_use_case/delete-job-profile");
const update_pending_job_profile_1 = require("../../domain/use-cases/job_profile_use_case/update-pending-job-profile");
const reject_job_profile_1 = require("../../domain/use-cases/job_profile_use_case/reject-job-profile");
const error_messages_1 = require("../../config/error.messages");
const feature_middleware_1 = require("../middlewares/feature-middleware");
const Features_1 = require("../../domain/constants/Features");
const vacancy_data_source_1 = require("../../data/data-sources/postgresql/vacancy-data-source");
function JobProfileRouter() {
    const jobProfileRouter = express_1.default.Router();
    const jobProfileRepository = new job_profile_data_source_1.JobProfileRepositoryImpl();
    // Activity Log setup
    const activityLogRepository = datasource_1.AppDataSource.getRepository(activity_log_entity_1.ActivityLogEntity);
    const activityLogDataSource = new activity_log_data_source_1.ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new activity_log_repository_1.ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new activity_log_service_1.ActivityLogService(activityLogRepositoryImpl);
    // Dependency Injection
    const deptRepository = datasource_1.AppDataSource.getRepository(department_entity_1.DepartmentEntity);
    const deptDataSource = new department_data_source_1.DepartmentDataSourceImpl(deptRepository);
    const deptRepositoryImpl = new department_repository_1.DepartmentRepositoryImpl(deptDataSource);
    // Initialize feature dependencies
    const featureDataSource = new feature_data_source_1.FeatureDataSourceImpl();
    const featureRepositoryImpl = new feature_repository_1.FeatureRepositoryImpl(featureDataSource);
    // User injection
    const userRepository = datasource_1.AppDataSource.getRepository(user_entity_1.UserEntity);
    const userDataSource = new user_data_source_1.PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new user_repository_1.UserRepositoryImpl(userDataSource);
    // Vacancy injection
    const vacancyRepository = new vacancy_data_source_1.VacancyRepositoryImpl();
    const createJobProfileUseCase = new create_job_profile_1.CreateJobProfile(jobProfileRepository, deptRepositoryImpl, userRepositoryImpl, featureRepositoryImpl, activityLogService);
    const updateJobProfileUseCase = new update_job_profile_1.UpdateJobProfile(jobProfileRepository, userRepositoryImpl, activityLogService);
    const toggleJobProfileUseCase = new toggle_job_profile_1.ToggleJobProfile(jobProfileRepository, userRepositoryImpl, activityLogService, vacancyRepository);
    const approveJobProfileUseCase = new approve_job_profile_1.ApproveJobProfile(jobProfileRepository, userRepositoryImpl, featureRepositoryImpl, activityLogService);
    const rejectJobProfileUseCase = new reject_job_profile_1.RejectJobProfile(jobProfileRepository, userRepositoryImpl, featureRepositoryImpl, activityLogService);
    const deleteJobProfileUseCase = new delete_job_profile_1.DeleteJobProfile(jobProfileRepository, userRepositoryImpl, featureRepositoryImpl, activityLogService);
    const jobProfilePdfService = new extract_jp_pdf_1.ExtractJPPDF();
    const updatePendingJobProfileUseCase = new update_pending_job_profile_1.updatePendingJobProfile(jobProfileRepository, deptRepositoryImpl, userRepositoryImpl, featureRepositoryImpl, activityLogService);
    jobProfileRouter.get('/', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const useCase = new get_all_job_profile_1.GetAllJobProfilesUseCase(jobProfileRepository);
            const jobProfiles = yield useCase.execute();
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: jobProfiles
            });
        }
        catch (error) {
            console.error("Error fetching job profiles:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    jobProfileRouter.get('/vacancy', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const useCase = new get_all_job_profile_1.GetNonVacancyJobProfilesUseCase(jobProfileRepository);
            const jobProfiles = yield useCase.execute();
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: jobProfiles
            });
        }
        catch (error) {
            console.error("Error fetching job profiles:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    jobProfileRouter.get('/cards', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const useCase = new get_all_job_profile_1.GetJobProfilesForCardViewUseCase(jobProfileRepository);
            const jobProfiles = yield useCase.execute();
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: jobProfiles
            });
        }
        catch (error) {
            console.error("Error fetching job profile cards:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Get job profile by ID
    jobProfileRouter.get("/:id", (0, feature_middleware_1.checkFeatureAccess)(Features_1.FEATURE_IDS.JOB_PROFILE_VIEW), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const jobProfileId = parseInt(req.params.id);
            const useCase = new get_all_job_profile_1.GetJobProfileByIdUseCase(jobProfileRepository, deptRepositoryImpl);
            const jobProfile = yield useCase.execute(jobProfileId);
            if (!jobProfile) {
                return res.status(404).json({
                    success: false,
                    message: error_messages_1.ErrorMessages.E8
                });
            }
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: jobProfile
            });
        }
        catch (error) {
            console.error("Error fetching job profile:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Get job profiles by department
    jobProfileRouter.get("/department/:department_id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const department_id = parseInt(req.params.department_id);
            const useCase = new get_all_job_profile_1.GetJobProfilesByDepartmentUseCase(jobProfileRepository);
            const jobProfiles = yield useCase.execute(department_id);
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: jobProfiles
            });
        }
        catch (error) {
            console.error("Error fetching job profiles by department:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    jobProfileRouter.post("/create", (0, validation_middleware_1.validationMiddleware)(JobProfiles_1.createJobProfileValidation), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const jobProfile = yield createJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: jobProfile
            });
        }
        catch (error) {
            console.error("Error creating job profile:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    jobProfileRouter.post("/create/PDF", multer_PDF_1.jobProfilePDF.single('job_profile_pdf'), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            // Check if file was uploaded
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "PDF file is required"
                });
            }
            // Extract job profile data using AI model
            const jobProfile = yield jobProfilePdfService.execute(req.file, req.body);
            // const jobProfile = await createJobProfileUseCase.execute(jobProfileData);
            res.status(201).json({
                success: true,
                message: "Job profile created successfully",
                data: {
                    jobProfile,
                    extractedSections: Object.keys(jobProfile).filter(key => Array.isArray(jobProfile[key]) &&
                        jobProfile[key].length > 0)
                }
            });
        }
        catch (error) {
            // Determine appropriate status code based on error type
            let statusCode = 500;
            let errorMessage = "Failed to create job profile";
            if (error instanceof Error) {
                errorMessage = error.message;
                // Set specific status codes for different error types
                if (error.message.includes('Invalid file type') ||
                    error.message.includes('PDF file is required')) {
                    statusCode = 400; // Bad Request
                }
                else if (error.message.includes('Unable to connect') ||
                    error.message.includes('AI service is running')) {
                    statusCode = 503; // Service Unavailable
                }
                else if (error.message.includes('timed out')) {
                    statusCode = 408; // Request Timeout
                }
                else if (error.message.includes('AI model server error')) {
                    statusCode = 502; // Bad Gateway
                }
            }
            res.status(statusCode).json({
                success: false,
                message: errorMessage,
                error: error instanceof Error ? error.message : "Unknown error occurred"
            });
        }
    }));
    jobProfileRouter.put("/update", (0, validation_middleware_1.validationMiddleware)(JobProfiles_1.updateJobProfileValidation), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const jobProfile = yield updateJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully updated job profile",
                data: jobProfile
            });
        }
        catch (error) {
            console.error("Error creating job profile:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Update pending job profile    
    jobProfileRouter.put("/pending/:id", (0, validation_middleware_1.validationMiddleware)(JobProfiles_1.updatePendingJobProfileValidation), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const jobProfile = yield updatePendingJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully updated job profile",
                data: jobProfile
            });
        }
        catch (error) {
            console.error("Error creating job profile:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Deactivate job profile
    jobProfileRouter.put("/deactivate/:id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const status = process.env.INACTIVE_STATUS || 'Inactive';
            const jobProfile = yield toggleJobProfileUseCase.execute(req.body, status);
            res.status(200).json({
                success: true,
                message: 'Successfully deactivated job profile',
                data: jobProfile
            });
        }
        catch (error) {
            console.error("Error deactivating job profile:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Activate job profile
    jobProfileRouter.put("/activate/:id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const status = process.env.ACTIVE_STATUS || 'Active';
            const jobProfile = yield toggleJobProfileUseCase.execute(req.body, status);
            res.status(200).json({
                success: true,
                message: 'Successfully activated job profile',
                data: jobProfile
            });
        }
        catch (error) {
            console.error("Error activating job profile:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Approve job profile
    jobProfileRouter.put("/approve/:id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const jobProfile = yield approveJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: 'Successfully approved job profile',
                data: jobProfile
            });
        }
        catch (error) {
            console.error("Error approving job profile:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Reject job profile
    jobProfileRouter.put("/reject/:id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const jobProfile = yield rejectJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: 'Successfully rejected job profile',
                data: jobProfile
            });
        }
        catch (error) {
            console.error("Error rejecting job profile:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Delete pending job profile
    jobProfileRouter.put("/delete/:id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const jobProfile = yield deleteJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: 'Successfully deleted job profile',
                data: jobProfile
            });
        }
        catch (error) {
            console.error("Error deleting job profile:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_DELETE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    return jobProfileRouter;
}
exports.default = JobProfileRouter;
