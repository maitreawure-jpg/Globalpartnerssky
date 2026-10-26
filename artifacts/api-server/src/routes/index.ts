import { Router, type IRouter } from "express";
import healthRouter from "./health";
import { publicRouter } from "./public";
import { applicationsRouter } from "./applications";
import { teamRouter } from "./team";

const router: IRouter = Router();

router.use(healthRouter);
router.use(publicRouter);
router.use(applicationsRouter);
router.use(teamRouter);

export default router;
