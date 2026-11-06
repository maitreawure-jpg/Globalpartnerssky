import { Router, type IRouter } from "express";
import healthRouter from "./health";
import { publicRouter } from "./public";
import { applicationsRouter } from "./applications";
import { teamRouter } from "./team";
import { authenticationRouter } from "./authentication";
import { inquiriesRouter } from "./inquiries";
import { publicIntakesRouter } from "./publicIntakes";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authenticationRouter);
router.use(publicRouter);
router.use(applicationsRouter);
router.use(inquiriesRouter);
router.use(publicIntakesRouter);
router.use(teamRouter);

export default router;
