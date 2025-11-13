// routes/photoEvaluationRoute.js
import express from "express";
import { evaluateAnswer } from "../controllers/photoevaluationController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", evaluateAnswer);

export default router;
