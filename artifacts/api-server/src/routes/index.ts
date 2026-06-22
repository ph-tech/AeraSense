import { Router, type IRouter } from "express";
import healthRouter from "./health";
import citiesRouter from "./cities";
import forecastRouter from "./forecast";
import enforcementRouter from "./enforcement";
import inspectionsRouter from "./inspections";

const router: IRouter = Router();

router.use(healthRouter);
router.use(citiesRouter);
router.use(forecastRouter);
router.use(enforcementRouter);
router.use(inspectionsRouter);

export default router;
