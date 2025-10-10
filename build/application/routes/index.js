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
const sample_data_source_1 = require("../../data/data-sources/mysql/sample-data-source");
const sample_entity_impl_1 = __importDefault(require("../../infrastructure/mysql/sample-entity-impl"));
const role_router_1 = __importDefault(require("./role-router"));
const express_1 = require("express");
const user_router_1 = __importDefault(require("./user-router"));
// import auth repositories
const auth_router_1 = __importDefault(require("./auth-router"));
const login_1 = require("../../domain/use-cases/auth_use_case/login");
const auth_repository_1 = require("../../domain/repositories/auth-repository");
const auth_data_source_1 = require("../../data/data-sources/postgresql/auth-data-source");
const auth_middleware_1 = require("../middlewares/auth-middleware");
const datasource_1 = require("../../infrastructure/connection/datasource");
const activity_log_entity_1 = require("../../infrastructure/entities/activity-log-entity");
const activity_log_service_1 = require("../../domain/services/Activity_Logs/activity-log-service");
const activity_log_repository_1 = require("../../domain/repositories/activity-log-repository");
const activity_log_data_source_1 = require("../../data/data-sources/postgresql/activity-log-data-source");
const feature_repository_1 = require("../../domain/repositories/feature-repository");
const feature_data_source_1 = require("../../data/data-sources/postgresql/feature-data-source");
const feature_router_1 = __importDefault(require("./feature-router"));
const job_profile_router_1 = __importDefault(require("./job-profile-router"));
const department_router_1 = __importDefault(require("./department-router"));
const vacancy_router_1 = __importDefault(require("./vacancy-router"));
class AppRoute {
    constructor() {
        this.initializedRouter = null;
    }
    getSampleEntityDataSource() {
        return __awaiter(this, void 0, void 0, function* () {
            return new sample_data_source_1.SampleEntityDatasource(new sample_entity_impl_1.default());
        });
    }
    setRoutes() {
        return __awaiter(this, void 0, void 0, function* () {
            // During app boot
            if (this.initializedRouter) {
                console.log('already initializee');
                return this.initializedRouter;
            }
            // initialize auth dependancies
            const authDataSource = new auth_data_source_1.AuthDataSourceImpl(datasource_1.AppDataSource);
            const authRepository = new auth_repository_1.AuthRepositoryImpl(authDataSource);
            // Initialize activity log dependencies
            const activityLogRepository = datasource_1.AppDataSource.getRepository(activity_log_entity_1.ActivityLogEntity);
            const activityLogDataSource = new activity_log_data_source_1.ActivityLogDataSourceImpl(activityLogRepository);
            const activityLogRepositoryImpl = new activity_log_repository_1.ActivityLogRepositoryImpl(activityLogDataSource);
            const activityLogService = new activity_log_service_1.ActivityLogService(activityLogRepositoryImpl);
            // Initialize feature dependencies
            const featureDataSource = new feature_data_source_1.FeatureDataSourceImpl();
            const featureRepository = new feature_repository_1.FeatureRepositoryImpl(featureDataSource);
            const loginUseCase = new login_1.Login(authRepository, process.env.JWT_SECRET || 'your-secrey-key', process.env.JWT_EXPIRS_IN || '24h', activityLogService, featureRepository);
            const router = (0, express_1.Router)();
            //Auth Routes
            const authRouter = (0, auth_router_1.default)(loginUseCase);
            router.use('/auth', authRouter);
            // Protected Routes
            const userRouter = (0, user_router_1.default)();
            const roleRouter = (0, role_router_1.default)();
            const featureRouter = (0, feature_router_1.default)();
            const jobProfileRouter = (0, job_profile_router_1.default)();
            const departmentRouter = (0, department_router_1.default)();
            const vacancyRouter = (0, vacancy_router_1.default)();
            router.get("/", (_req, res) => {
                res.send("Response from Sample Service");
            });
            const authMiddleware = (0, auth_middleware_1.authenticateToken)(process.env.JWT_SECRET || 'your-secret-key');
            // router.use("/samples", authMiddleware, sampleRouter);
            router.use("/users", authMiddleware, userRouter);
            router.use("/roles", authMiddleware, roleRouter);
            router.use("/features", authMiddleware, featureRouter);
            router.use("/job-profiles", authMiddleware, jobProfileRouter);
            router.use("/departments", authMiddleware, departmentRouter);
            router.use('/vacancy', authMiddleware, vacancyRouter);
            this.initializedRouter = router;
            return router;
        });
    }
}
exports.default = AppRoute;
