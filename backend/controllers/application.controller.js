import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { emitToUser } from "../utils/socket.js";
import { pushNotification } from "../utils/notification.js";

export const applyJob = async (req, res) => {
    try {
        const userId = req.id;
        const jobId = req.params.id;
        if (!jobId) {
            return res.status(400).json({
                message: "Job id is required.",
                success: false
            })
        };
        // check if the user has already applied for the job
        const existingApplication = await Application.findOne({ job: jobId, applicant: userId });

        if (existingApplication) {
            return res.status(400).json({
                message: "You have already applied for this jobs",
                success: false
            });
        }

        // check if the jobs exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            })
        }
        // create a new application
        const newApplication = await Application.create({
            job:jobId,
            applicant:userId,
        });

        job.applications.push(newApplication._id);
        await job.save();

        // notify job creator (recruiter/admin)
        if (job.created_by) {
            emitToUser(job.created_by, 'application:new', {
                jobId: job._id,
                applicationId: newApplication._id,
                applicantId: userId
            });
            await pushNotification({
                userId: job.created_by,
                type: 'application',
                title: 'New Application Received',
                message: 'A candidate just applied to your job.',
                metadata: { jobId: job._id, applicationId: newApplication._id }
            });
        }
        return res.status(201).json({
            message:"Job applied successfully.",
            success:true
        })
    } catch (error) {
        console.log(error);
    }
};
export const getAppliedJobs = async (req,res) => {
    try {
        const userId = req.id;
        const application = await Application.find({applicant:userId}).sort({createdAt:-1}).populate({
            path:'job',
            options:{sort:{createdAt:-1}},
            populate:{
                path:'company',
                options:{sort:{createdAt:-1}},
            }
        });
        if(!application){
            return res.status(404).json({
                message:"No Applications",
                success:false
            })
        };
        return res.status(200).json({
            application,
            success:true
        })
    } catch (error) {
        console.log(error);
    }
}
// admin dekhega kitna user ne apply kiya hai
export const getApplicants = async (req,res) => {
    try {
        const jobId = req.params.id;
        const { status, shortlisted, skills, qualification, minExperience } = req.query;
        const job = await Job.findById(jobId).populate({
            path:'applications',
            options:{sort:{createdAt:-1}},
            populate:{
                path:'applicant'
            }
        });
        if(!job){
            return res.status(404).json({
                message:'Job not found.',
                success:false
            })
        };
        let applications = job.applications;
        if (status) {
            applications = applications.filter(a => a.status === status.toLowerCase());
        }
        if (shortlisted !== undefined) {
            const desired = String(shortlisted) === 'true';
            applications = applications.filter(a => a.shortlisted === desired);
        }
        if (skills) {
            const required = skills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
            if (required.length) {
                applications = applications.filter(a => {
                    const userSkills = (a.applicant?.profile?.skills || []).map(s => String(s).toLowerCase());
                    return required.every(r => userSkills.includes(r));
                });
            }
        }
        if (qualification) {
            const q = qualification.toLowerCase();
            applications = applications.filter(a => (a.applicant?.profile?.highestQualification || '').toLowerCase().includes(q));
        }
        if (minExperience) {
            const minExpValue = Number(minExperience);
            if (!Number.isNaN(minExpValue)) {
                applications = applications.filter(a => (a.applicant?.profile?.experienceYears || 0) >= minExpValue);
            }
        }
        return res.status(200).json({ job: { ...job.toObject(), applications }, success:true });
    } catch (error) {
        console.log(error);
    }
}
export const updateStatus = async (req,res) => {
    try {
        const {status} = req.body;
        const applicationId = req.params.id;
        if(!status){
            return res.status(400).json({
                message:'status is required',
                success:false
            })
        };

        // find the application by applicantion id
        const application = await Application.findOne({_id:applicationId});
        if(!application){
            return res.status(404).json({
                message:"Application not found.",
                success:false
            })
        };

        // update the status
        application.status = status.toLowerCase();
        await application.save();

        // notify applicant
        emitToUser(application.applicant, 'application:status', {
            applicationId: application._id,
            status: application.status
        });
        await pushNotification({
            userId: application.applicant,
            type: 'application',
            title: 'Application Status Updated',
            message: `Your application status is now ${application.status}.`,
            metadata: { applicationId: application._id }
        });

        return res.status(200).json({
            message:"Status updated successfully.",
            success:true
        });

    } catch (error) {
        console.log(error);
    }
}

export const toggleShortlist = async (req, res) => {
    try {
        const applicationId = req.params.id;
        const { shortlisted } = req.body;
        const application = await Application.findById(applicationId);
        if(!application){
            return res.status(404).json({ message:'Application not found.', success:false });
        }
        application.shortlisted = Boolean(shortlisted);
        await application.save();
        return res.status(200).json({ success:true, message: application.shortlisted ? 'Shortlisted' : 'Removed from shortlist' });
    } catch (error) {
        console.log(error);
    }
}