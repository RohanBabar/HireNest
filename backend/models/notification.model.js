import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['job', 'application', 'interview', 'offer', 'message', 'system'], default: 'system' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    metadata: { type: Object },
    read: { type: Boolean, default: false }
}, { timestamps: true });

export const Notification = mongoose.model('Notification', notificationSchema);


