import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { getQuestionSet } from "../controllers/questionController.js";

const router = express.Router();

router.get("/set", verifyToken, getQuestionSet);

export default router;
