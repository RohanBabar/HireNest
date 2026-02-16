import mongoose from "mongoose";
import { Message } from "../models/message.model.js";
import { User } from "../models/user.model.js";
import { emitToUser } from "../utils/socket.js";
import { pushNotification } from "../utils/notification.js";

export const sendMessage = async (req, res) => {
    try {
        const sender = req.id;
        const { receiver, text, jobId, applicationId } = req.body;
        if (!receiver || !text) {
            return res.status(400).json({ message: 'receiver and text are required', success: false });
        }
        const msg = await Message.create({ sender, receiver, text, job: jobId, application: applicationId });

        emitToUser(receiver, 'message:new', { 
            _id: msg._id, sender, receiver, text, jobId, applicationId, createdAt: msg.createdAt 
        });
        emitToUser(sender, 'message:new', { 
            _id: msg._id, sender, receiver, text, jobId, applicationId, createdAt: msg.createdAt 
        });
        await pushNotification({
            userId: receiver,
            type: 'message',
            title: 'New Message',
            message: text.substring(0, 80),
            metadata: { sender }
        });

        return res.status(201).json({ message: 'Message sent', data: msg, success: true });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error', success: false });
    }
}

export const getConversation = async (req, res) => {
    try {
        const userId = req.id;
        const otherUserId = req.params.userId;
        const messages = await Message.find({
            $or: [
                { sender: userId, receiver: otherUserId },
                { sender: otherUserId, receiver: userId }
            ]
        }).sort({ createdAt: 1 });
        return res.status(200).json({ success: true, messages });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error', success: false });
    }
}

export const listConversations = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.id);
        const conversations = await Message.aggregate([
            { $match: { $or: [{ sender: userId }, { receiver: userId }] } },
            { $sort: { createdAt: -1 } },
            {
                $project: {
                    counterpart: {
                        $cond: [{ $eq: ['$sender', userId] }, '$receiver', '$sender']
                    },
                    lastMessage: '$text',
                    lastSender: '$sender',
                    createdAt: 1
                }
            },
            {
                $group: {
                    _id: '$counterpart',
                    lastMessage: { $first: '$lastMessage' },
                    lastSender: { $first: '$lastSender' },
                    updatedAt: { $first: '$createdAt' }
                }
            },
            { $sort: { updatedAt: -1 } }
        ]);
        const ids = conversations.map(c => c._id);
        const users = await User.find({ _id: { $in: ids } }).select('fullname email role profile.profilePhoto');
        const map = new Map(users.map(user => [user._id.toString(), user]));
        const formatted = conversations.map(conv => ({
            user: map.get(conv._id.toString()),
            lastMessage: conv.lastMessage,
            lastSender: conv.lastSender,
            updatedAt: conv.updatedAt
        })).filter(item => item.user);

        return res.status(200).json({ success: true, conversations: formatted });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error', success: false });
    }
};





