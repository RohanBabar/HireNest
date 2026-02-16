import { Notification } from "../models/notification.model.js";
import { emitToUser } from "./socket.js";

export const pushNotification = async ({
    userId,
    type = 'system',
    title,
    message,
    metadata = {}
}) => {
    if (!userId || !title || !message) return null;
    const notification = await Notification.create({
        user: userId,
        type,
        title,
        message,
        metadata
    });
    emitToUser(userId, 'notification:new', notification);
    return notification;
};

export const pushBulkNotifications = async (payloads = []) => {
    if (!payloads.length) return [];
    const docs = await Notification.insertMany(payloads.map(payload => ({
        user: payload.userId,
        type: payload.type || 'system',
        title: payload.title,
        message: payload.message,
        metadata: payload.metadata || {}
    })));
    docs.forEach(doc => emitToUser(doc.user.toString(), 'notification:new', doc));
    return docs;
};


