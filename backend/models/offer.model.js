import mongoose from "mongoose";

const offerSchema = new mongoose.Schema({
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    roleTitle: { type: String, required: true },
    salary: { type: Number, required: true },
    joiningDate: { type: Date, required: true },
    pdfUrl: { type: String },
    status: { type: String, enum: ['issued', 'accepted', 'declined'], default: 'issued' }
}, { timestamps: true });

export const Offer = mongoose.model('Offer', offerSchema);





