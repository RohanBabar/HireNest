import { Interview } from "../models/interview.model.js";
import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { emitToUser } from "../utils/socket.js";
import { pushNotification } from "../utils/notification.js";

export const createInterview = async (req, res) => {
    try {
        const interviewer = req.id;
        const { applicationId, scheduledAt, meetingLink, notes } = req.body;
        if (!applicationId || !scheduledAt) {
            return res.status(400).json({ message: 'applicationId and scheduledAt are required', success: false });
        }
        const application = await Application.findById(applicationId);
        if (!application) return res.status(404).json({ message: 'Application not found', success: false });
        const job = await Job.findById(application.job);

        const interview = await Interview.create({
            application: application._id,
            job: job._id,
            candidate: application.applicant,
            interviewer,
            scheduledAt: new Date(scheduledAt),
            meetingLink,
            notes
        });

        emitToUser(application.applicant, 'interview:scheduled', {
            interviewId: interview._id,
            scheduledAt: interview.scheduledAt,
            meetingLink: interview.meetingLink
        });
        await pushNotification({
            userId: application.applicant,
            type: 'interview',
            title: 'Interview Scheduled',
            message: `Interview for ${job.title} on ${new Date(interview.scheduledAt).toLocaleString()}.`,
            metadata: { interviewId: interview._id }
        });

        return res.status(201).json({ success: true, message: 'Interview scheduled', interview });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const updateInterview = async (req, res) => {
    try {
        const { id } = req.params;
        const { scheduledAt, meetingLink, status, notes } = req.body;
        const interview = await Interview.findById(id);
        if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

        if (scheduledAt) interview.scheduledAt = new Date(scheduledAt);
        if (meetingLink !== undefined) interview.meetingLink = meetingLink;
        if (status) interview.status = status;
        if (notes !== undefined) interview.notes = notes;
        await interview.save();

        emitToUser(interview.candidate, 'interview:updated', {
            interviewId: interview._id,
            status: interview.status,
            scheduledAt: interview.scheduledAt
        });
        emitToUser(interview.interviewer, 'interview:updated', {
            interviewId: interview._id,
            status: interview.status,
            scheduledAt: interview.scheduledAt
        });
        await pushNotification({
            userId: interview.candidate,
            type: 'interview',
            title: 'Interview Updated',
            message: `Interview status updated to ${interview.status}.`,
            metadata: { interviewId: interview._id }
        });
        await pushNotification({
            userId: interview.interviewer,
            type: 'interview',
            title: 'Interview Updated',
            message: `Interview status updated to ${interview.status}.`,
            metadata: { interviewId: interview._id }
        });

        return res.status(200).json({ success: true, message: 'Interview updated', interview });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const listMyInterviews = async (req, res) => {
    try {
        const userId = req.id;
        const interviews = await Interview.find({
            $or: [{ candidate: userId }, { interviewer: userId }]
        }).sort({ scheduledAt: 1 }).populate('job').populate('communications.sender', 'fullname profile.profilePhoto');
        return res.status(200).json({ success: true, interviews });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const addInterviewComment = async (req, res) => {
    try {
        const userId = req.id;
        const { id } = req.params;
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ success: false, message: 'Message is required' });
        }
        const interview = await Interview.findById(id);
        if (!interview) {
            return res.status(404).json({ success: false, message: 'Interview not found' });
        }
        const participantIds = [interview.candidate.toString(), interview.interviewer.toString()];
        if (!participantIds.includes(String(userId))) {
            return res.status(403).json({ success: false, message: 'Not part of this interview' });
        }

        interview.communications.push({ sender: userId, message });
        await interview.save();
        await interview.populate('communications.sender', 'fullname profile.profilePhoto');

        const target = interview.candidate.toString() === String(userId) ? interview.interviewer : interview.candidate;
        emitToUser(target, 'interview:message', { interviewId: interview._id, sender: userId, message });
        await pushNotification({
            userId: target,
            type: 'interview',
            title: 'Interview Message',
            message,
            metadata: { interviewId: interview._id }
        });

        return res.status(200).json({ success: true, communications: interview.communications });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};





