import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { addInterviewComment, createInterview, listMyInterviews, updateInterview } from "../controllers/interview.controller.js";

const router = express.Router();

router.route('/').get(isAuthenticated, listMyInterviews);
router.route('/').post(isAuthenticated, createInterview);
router.route('/:id').put(isAuthenticated, updateInterview);
router.route('/:id/comment').post(isAuthenticated, addInterviewComment);

export default router;





