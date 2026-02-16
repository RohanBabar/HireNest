import { Job } from "../models/job.model.js";
import { Application } from "../models/application.model.js";
import { User } from "../models/user.model.js";
import { Interview } from "../models/interview.model.js";
import { Offer } from "../models/offer.model.js";

export const getRecruiterSummary = async (req, res) => {
    try {
        const recruiterId = req.id;

        const totalJobs = await Job.countDocuments({ created_by: recruiterId });
        const totalApplications = await Application.countDocuments({ job: { $in: await Job.find({ created_by: recruiterId }).distinct('_id') } });

        // applications by status
        const statusAgg = await Application.aggregate([
            { $match: { job: { $in: await Job.find({ created_by: recruiterId }).distinct('_id') } } },
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);
        const byStatus = statusAgg.reduce((acc, cur) => { acc[cur._id] = cur.count; return acc; }, { pending: 0, accepted: 0, rejected: 0 });

        // last 30 days applications per day
        const since = new Date(); since.setDate(since.getDate() - 30);
        const perDay = await Application.aggregate([
            { $match: { createdAt: { $gte: since }, job: { $in: await Job.find({ created_by: recruiterId }).distinct('_id') } } },
            { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]);

        return res.status(200).json({ success: true, data: { totalJobs, totalApplications, byStatus, perDay } });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const getAdminOverview = async (req, res) => {
    try {
        const [
            totalUsers,
            totalStudents,
            totalRecruiters,
            totalJobs,
            activeJobs,
            expiredJobs,
            totalApplications,
            totalInterviews,
            totalOffers
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: 'student' }),
            User.countDocuments({ role: 'recruiter' }),
            Job.countDocuments(),
            Job.countDocuments({ status: 'active' }),
            Job.countDocuments({ status: 'expired' }),
            Application.countDocuments(),
            Interview.countDocuments(),
            Offer.countDocuments()
        ]);

        const jobsByType = await Job.aggregate([
            { $group: { _id: "$jobType", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        const applicationsTrend = await Application.aggregate([
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: -1 } },
            { $limit: 14 },
            { $sort: { _id: 1 } }
        ]);

        return res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalStudents,
                totalRecruiters,
                totalJobs,
                activeJobs,
                expiredJobs,
                totalApplications,
                totalInterviews,
                totalOffers,
                jobsByType,
                applicationsTrend
            }
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};





