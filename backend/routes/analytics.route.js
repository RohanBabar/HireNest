import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import isRecruiterApproved from "../middlewares/isRecruiterApproved.js";
import isAdmin from "../middlewares/isAdmin.js";
import { getAdminOverview, getRecruiterSummary } from "../controllers/analytics.controller.js";

const router = express.Router();

router.route('/recruiter/summary').get(isAuthenticated, isRecruiterApproved, getRecruiterSummary);
router.route('/admin/overview').get(isAuthenticated, isAdmin, getAdminOverview);

export default router;





