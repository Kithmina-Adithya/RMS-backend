import { SampleEntityDatasource } from "../../data/data-sources/mysql/sample-data-source";
import SampleEntityImpl from "../../infrastructure/mysql/sample-entity-impl";
import { SampleRepositoryImpl } from "../../domain/repositories/sample-repository";
import RoleRouter from "./role-router";
import { Router } from "express";



import { GetOneSample } from "../../domain/use-cases/get-one-sample";
import { CreateSample } from "../../domain/use-cases/create-sample";
import UserRouter from "./user-router";
import SamplesRouter from "./sample-router";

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


    const sampleEntityImpl = new SampleEntityImpl();
    const sampleDatasource = new SampleEntityDatasource(sampleEntityImpl);
    const sampleRepository = new SampleRepositoryImpl(sampleDatasource);

    const sampleRouter = SamplesRouter(
      new GetOneSample(sampleRepository),
      new CreateSample(sampleRepository)
    );
    const router: Router = Router();

    const userRouter = UserRouter();
    const roleRouter = RoleRouter();

    router.get("/", (_req, res) => {
      res.send("Response from Sample Service");
    });

    router.use("/samples", sampleRouter);
    router.use("/users", userRouter);
    router.use("/roles", roleRouter);

    this.initializedRouter = router;
    return router;
  }
}
