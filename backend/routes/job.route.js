import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { getAdminJobs, getAllJobs, getJobById, postJob, renewJob } from "../controllers/job.controller.js";
import isRecruiterApproved from "../middlewares/isRecruiterApproved.js";

const router = express.Router();

router.route("/post").post(isAuthenticated, isRecruiterApproved, postJob);
router.route("/get").get(isAuthenticated, getAllJobs);
router.route("/getadminjobs").get(isAuthenticated, getAdminJobs);
router.route("/get/:id").get(isAuthenticated, getJobById);
router.route("/:id/renew").post(isAuthenticated, isRecruiterApproved, renewJob);

export default router;

