import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { getConversation, listConversations, sendMessage } from "../controllers/message.controller.js";

const router = express.Router();

router.route('/').get(isAuthenticated, listConversations);
router.route('/send').post(isAuthenticated, sendMessage);
router.route('/:userId').get(isAuthenticated, getConversation);

export default router;





