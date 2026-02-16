import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    requirements: [{
        type: String
    }],
    salary: {
        type: Number,
        required: true
    },
    experienceLevel:{
        type:Number,
        required:true,
    },
    location: {
        type: String,
        required: true
    },
    jobType: {
        type: String,
        required: true
    },
    position: {
        type: Number,
        required: true
    },
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    applications: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Application',
        }
    ],
    expiresAt: {
        type: Date,
        default: () => {
            const date = new Date();
            date.setDate(date.getDate() + 30);
            return date;
        }
    },
    status: {
        type: String,
        enum: ['draft', 'active', 'expired'],
        default: 'active'
    },
    expiredAt: { type: Date },
    renewedAt: { type: Date },
    renewCount: { type: Number, default: 0 }
},{timestamps:true});
export const Job = mongoose.model("Job", jobSchema);