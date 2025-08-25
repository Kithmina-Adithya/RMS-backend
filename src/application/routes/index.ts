import { SampleEntityDatasource } from "../../data/data-sources/mysql/sample-data-source";
import SampleEntityImpl from "../../infrastructure/mysql/sample-entity-impl";
import { SampleRepositoryImpl } from "../../domain/repositories/sample-repository";
import RoleRouter from "./role-router";
import { Router } from "express";
import { GetOneSample } from "../../domain/use-cases/get-one-sample";
import { CreateSample } from "../../domain/use-cases/create-sample";
import UserRouter from "./user-router";
import SamplesRouter from "./sample-router";

// import auth repositories
import AuthRouter from "./auth-router";
import { Login } from "../../domain/use-cases/auth_use_case/login";
import { AuthRepositoryImpl } from "../../domain/repositories/auth-repository";
import { AuthDataSourceImpl } from "../../data/data-sources/postgresql/auth-data-source";
import { authenticateToken } from "../middlewares/auth-middleware";
import { AppDataSource } from "../../infrastructure/connection/datasource";

import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import { ActivityLogService } from "../../domain/services/activity-log-service";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";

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

    // const sampleEntityImpl = new SampleEntityImpl();
    // const sampleDatasource = new SampleEntityDatasource(sampleEntityImpl);
    // const sampleRepository = new SampleRepositoryImpl(sampleDatasource);

    // const sampleRouter = SamplesRouter(
    //   new GetOneSample(sampleRepository),
    //   new CreateSample(sampleRepository)
    // );

    // initialize auth dependancies
    const authDataSource = new AuthDataSourceImpl(AppDataSource);
    const authRepository = new AuthRepositoryImpl(authDataSource);

    // Initialize activity log dependencies
    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    const loginUseCase = new Login(
      authRepository,
      process.env.JWT_SECRET || 'your-secrey-key',
      process.env.JWT_EXPIRS_IN || '24h',
      activityLogService
    );

    const router: Router = Router();

    //Auth Routes
    const authRouter = AuthRouter(loginUseCase);
    router.use('/auth', authRouter);

    // Protected Routes
    const userRouter = UserRouter();
    const roleRouter = RoleRouter();

    router.get("/", (_req, res) => {
      res.send("Response from Sample Service");
    });

    const authMiddleware = authenticateToken(process.env.JWT_SECRET || 'your-secret-key');

    // router.use("/samples", authMiddleware, sampleRouter);gi
    router.use("/users", authMiddleware, userRouter);
    router.use("/roles", authMiddleware, roleRouter);

    this.initializedRouter = router;
    return router;
  }
}
