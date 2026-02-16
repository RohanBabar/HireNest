import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";
import { pushBulkNotifications, pushNotification } from "../utils/notification.js";

const refreshExpiredJobs = async () => {
    const now = new Date();
    await Job.updateMany(
        { status: { $ne: 'expired' }, expiresAt: { $lte: now } },
        { $set: { status: 'expired', expiredAt: now } }
    );
};

// admin post krega job
export const postJob = async (req, res) => {
    try {
        const { title, description, requirements, salary, location, jobType, experience, position, companyId, expiresAt, expiryDays } = req.body;
        const userId = req.id;

        if (!title || !description || !requirements || !salary || !location || !jobType || !experience || !position || !companyId) {
            return res.status(400).json({
                message: "Somethin is missing.",
                success: false
            })
        };
        await refreshExpiredJobs();

        const computedExpiry = (() => {
            if (expiresAt) return new Date(expiresAt);
            const days = Number(expiryDays) || 30;
            const date = new Date();
            date.setDate(date.getDate() + days);
            return date;
        })();

        const job = await Job.create({
            title,
            description,
            requirements: requirements.split(","),
            salary: Number(salary),
            location,
            jobType,
            experienceLevel: experience,
            position,
            company: companyId,
            created_by: userId,
            expiresAt: computedExpiry,
            status: 'active'
        });

        // notify matching students about new job
        const students = await User.find({ role: 'student' }).select('_id profile.skills profile.resumeSkills');
        const jobSkills = job.requirements.map(req => String(req).trim().toLowerCase()).filter(Boolean);
        const payloads = students.filter(student => {
            const skills = new Set([
                ...(student.profile?.resumeSkills || []),
                ...(student.profile?.skills || [])
            ].map(skill => String(skill).trim().toLowerCase()));
            if (skills.size === 0) return false;
            return jobSkills.some(skill => skills.has(skill));
        }).map(student => ({
            userId: student._id,
            type: 'job',
            title: 'New Job Matching Your Skills',
            message: `${job.title} at ${job.location} might interest you.`,
            metadata: { jobId: job._id }
        }));
        if (payloads.length) {
            await pushBulkNotifications(payloads);
        } else if (students.length) {
            await pushBulkNotifications(students.map(student => ({
                userId: student._id,
                type: 'job',
                title: 'New Job Posted',
                message: `${job.title} has just been posted.`,
                metadata: { jobId: job._id }
            })));
        }

        return res.status(201).json({
            message: "New job created successfully.",
            job,
            success: true
        });
    } catch (error) {
        console.log(error);
    }
}
// student k liye
export const getAllJobs = async (req, res) => {
    try {
        await refreshExpiredJobs();
        const keyword = req.query.keyword || "";
        const query = {
            status: 'active',
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
            ]
        };
        const jobs = await Job.find(query).populate({
            path: "company"
        }).sort({ createdAt: -1 });
        if (!jobs) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({
            jobs,
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
// student
export const getJobById = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId).populate({
            path:"applications"
        });
        if (!job) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({ job, success: true });
    } catch (error) {
        console.log(error);
    }
}
// admin kitne job create kra hai abhi tk
export const getAdminJobs = async (req, res) => {
    try {
        await refreshExpiredJobs();
        const adminId = req.id;
        const jobs = await Job.find({ created_by: adminId }).populate({
            path:'company',
            createdAt:-1
        });
        if (!jobs) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({
            jobs,
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}

export const renewJob = async (req, res) => {
    try {
        const userId = req.id;
        const { id } = req.params;
        const { expiresAt, expiryDays } = req.body;
        const job = await Job.findById(id);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }
        if (job.created_by.toString() !== userId.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        const newExpiry = (() => {
            if (expiresAt) return new Date(expiresAt);
            const days = Number(expiryDays) || 30;
            const date = new Date();
            date.setDate(date.getDate() + days);
            return date;
        })();
        job.expiresAt = newExpiry;
        job.status = 'active';
        job.renewedAt = new Date();
        job.expiredAt = null;
        job.renewCount = (job.renewCount || 0) + 1;
        await job.save();
        await job.populate('company');

        await pushNotification({
            userId,
            type: 'job',
            title: 'Job Renewed',
            message: `${job.title} is active until ${newExpiry.toDateString()}.`,
            metadata: { jobId: job._id }
        });

        return res.status(200).json({ success: true, message: 'Job renewed', job });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};
