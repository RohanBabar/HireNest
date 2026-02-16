import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { listNotifications, markAllNotificationsRead, markNotificationRead } from "../controllers/notification.controller.js";

const router = express.Router();

router.route('/').get(isAuthenticated, listNotifications);
router.route('/read-all').post(isAuthenticated, markAllNotificationsRead);
router.route('/:id/read').post(isAuthenticated, markNotificationRead);

export default router;


