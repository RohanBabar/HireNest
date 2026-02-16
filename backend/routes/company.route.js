import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { getCompany, getCompanyById, registerCompany, updateCompany } from "../controllers/company.controller.js";
import { singleUpload } from "../middlewares/mutler.js";
import isRecruiterApproved from "../middlewares/isRecruiterApproved.js";

const router = express.Router();

router.route("/register").post(isAuthenticated, isRecruiterApproved, registerCompany);
router.route("/get").get(isAuthenticated,getCompany);
router.route("/get/:id").get(isAuthenticated,getCompanyById);
router.route("/update/:id").put(isAuthenticated, isRecruiterApproved, singleUpload, updateCompany);

export default router;

