import { Router } from "express";
import CareerPublicRouter from "./career-public-router";

export default class PublicAppRoute {
  private initializedRouter: Router | null = null;

  async setRoutes() {
    if (this.initializedRouter) return this.initializedRouter;
    const router = Router();

    // All public endpoints live here
    router.use("/", CareerPublicRouter());

    this.initializedRouter = router;
    return router;
  }
}
