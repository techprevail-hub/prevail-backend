import { Router } from "express";
import verifyToken from "../../middleware/verifyToken.js";
import { submitReview } from "../../controllers/role-seeker/reviews.controller.js";

const router = Router();

router.post("/", verifyToken, submitReview);

export default router;