import { SampleEntityDatasource } from "../../data/data-sources/mysql/sample-data-source";
import SampleEntityImpl from "../../infrastructure/mysql/sample-entity-impl";
import RoleRouter from "./role-router";
import { Router } from "express";
import UserRouter from "./user-router";

// import auth repositories
import AuthRouter from "./auth-router";
import { Login } from "../../domain/use-cases/auth_use_case/login";
import { AuthRepositoryImpl } from "../../domain/repositories/auth-repository";
import { AuthDataSourceImpl } from "../../data/data-sources/postgresql/auth-data-source";
import { authenticateToken } from "../middlewares/auth-middleware";
import { AppDataSource } from "../../infrastructure/connection/datasource";

import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import { ActivityLogService } from "../../domain/services/Activity_Logs/activity-log-service";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";

import { FeatureRepositoryImpl } from "../../domain/repositories/feature-repository";
import { FeatureDataSourceImpl } from "../../data/data-sources/postgresql/feature-data-source";
import FeatureRouter from "./feature-router";
import JobProfileRouter from "./job-profile-router";
import DepartmentRouter from "./department-router";
import VacancyRouter from "./vacancy-router";
import CandidateRouter from "./candidate-router";
import ApplicationRouter from "./application-router";
import InterviewRouter from "./interview-router";
import DashboardRouter from "./dashboard-router";
import NotificationRouter from "./notification-router";
import ReportsRouter from "./reports-router";

export default class AppRoute {

  private initializedRouter: Router | null = null;

  async getSampleEntityDataSource() {
    return new SampleEntityDatasource(new SampleEntityImpl());
  }

  async setRoutes() {
    // During app boot

    if (this.initializedRouter) {
      console.log('already initializee')
      return this.initializedRouter;
    }

    // initialize auth dependancies
    const authDataSource = new AuthDataSourceImpl(AppDataSource);
    const authRepository = new AuthRepositoryImpl(authDataSource);

    // Initialize activity log dependencies
    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    // Initialize feature dependencies
    const featureDataSource = new FeatureDataSourceImpl();
    const featureRepository = new FeatureRepositoryImpl(featureDataSource);
  
    const loginUseCase = new Login(
      authRepository,
      process.env.JWT_SECRET || 'your-secrey-key',
      process.env.JWT_EXPIRS_IN || '24h',
      activityLogService,
      featureRepository
    );

    const router: Router = Router();

    //Auth Routes
    const authRouter = AuthRouter(loginUseCase);
    router.use('/auth', authRouter);

    // Protected Routes
    const userRouter = UserRouter();
    const roleRouter = RoleRouter();
    const featureRouter = FeatureRouter();
    const jobProfileRouter = JobProfileRouter();
    const departmentRouter = DepartmentRouter();
    const vacancyRouter = VacancyRouter();
    const candidateRouter = CandidateRouter();
    const applicationRouter = ApplicationRouter();
    const interviewRouter = InterviewRouter();
    const dashboardRouter = DashboardRouter();
    const notificationRouter = NotificationRouter();
    const reportsRouter = ReportsRouter();

    router.get("/", (_req, res) => {
      res.send("Response from Sample Service");
    });

    const authMiddleware = authenticateToken(process.env.JWT_SECRET || 'your-secret-key');

    // router.use("/samples", authMiddleware, sampleRouter);
    router.use("/users", authMiddleware, userRouter);
    router.use("/roles", authMiddleware, roleRouter);
    router.use("/features", authMiddleware, featureRouter);
    router.use("/job-profiles", authMiddleware, jobProfileRouter);
    router.use("/departments", authMiddleware, departmentRouter);
    router.use('/vacancy', authMiddleware, vacancyRouter);
    router.use('/candidates', authMiddleware, candidateRouter);
    router.use('/applications', authMiddleware, applicationRouter);
    router.use('/interviews', authMiddleware, interviewRouter);
    router.use('/dashboard', authMiddleware, dashboardRouter);
    router.use('/notifications', authMiddleware, notificationRouter);
    router.use('/reports', authMiddleware, ReportsRouter());

    this.initializedRouter = router;
    return router;
  }
}