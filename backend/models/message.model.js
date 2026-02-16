import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' }
}, { timestamps: true });

export const Message = mongoose.model('Message', messageSchema);





