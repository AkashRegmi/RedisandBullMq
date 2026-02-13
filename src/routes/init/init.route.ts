import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { InitController } from "../../controllers/init/init.controller";
const router = Router();
router.get("/auth/init", authenticate, InitController.initController);

export default router;
