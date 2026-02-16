import { Notification } from "../models/notification.model.js";

export const listNotifications = async (req, res) => {
    try {
        const userId = req.id;
        const limit = Number(req.query.limit) || 20;
        const notifications = await Notification.find({ user: userId })
            .sort({ createdAt: -1 })
            .limit(limit);
        const unreadCount = await Notification.countDocuments({ user: userId, read: false });
        return res.status(200).json({ success: true, notifications, unreadCount });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const markNotificationRead = async (req, res) => {
    try {
        const userId = req.id;
        const { id } = req.params;
        await Notification.updateOne({ _id: id, user: userId }, { $set: { read: true } });
        const unreadCount = await Notification.countDocuments({ user: userId, read: false });
        return res.status(200).json({ success: true, unreadCount });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const markAllNotificationsRead = async (req, res) => {
    try {
        const userId = req.id;
        await Notification.updateMany({ user: userId, read: false }, { $set: { read: true } });
        return res.status(200).json({ success: true });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};


