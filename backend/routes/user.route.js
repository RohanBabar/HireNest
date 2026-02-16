import express from "express";
import { approveRecruiter, changeAdminPassword, getBookmarks, getPendingRecruiters, getRecommendedJobs, login, logout, register, toggleBookmark, updateProfile } from "../controllers/user.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import isAdmin from "../middlewares/isAdmin.js";
import { singleUpload } from "../middlewares/mutler.js";
 
const router = express.Router();

router.route("/register").post(singleUpload,register);
router.route("/login").post(login);
router.route("/logout").get(logout);
router.route("/profile/update").post(isAuthenticated,singleUpload,updateProfile);
router.route("/bookmarks").get(isAuthenticated, getBookmarks);
router.route("/bookmark/:jobId").post(isAuthenticated, toggleBookmark);
router.route("/recommendations").get(isAuthenticated, getRecommendedJobs);
router.route("/admin/change-password").post(isAuthenticated, isAdmin, changeAdminPassword);
// admin endpoints
router.route("/recruiters/pending").get(isAuthenticated, isAdmin, getPendingRecruiters);
router.route("/recruiters/:id/approve").post(isAuthenticated, isAdmin, approveRecruiter);

export default router;

