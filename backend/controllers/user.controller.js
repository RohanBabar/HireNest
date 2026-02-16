import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";
import { Job } from "../models/job.model.js";
import { emitToUser } from "../utils/socket.js";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

const KNOWN_SKILLS = [
    'javascript','typescript','react','node','express','mongodb','mysql','postgres','aws',
    'azure','docker','kubernetes','html','css','tailwind','next','redux','git','github',
    'java','python','django','flask','c++','c#','angular','vue','rest','graphql'
].map(skill => skill.toLowerCase());

const extractSkillsFromResume = async (file) => {
    if (!file?.buffer || file.mimetype !== 'application/pdf') {
        return { skills: [], summary: "" };
    }
    try {
        const parsed = await pdfParse(file.buffer);
        const text = parsed.text || "";
        const normalized = text.toLowerCase();
        const skills = Array.from(new Set(KNOWN_SKILLS.filter(skill => normalized.includes(skill))));
        const summary = text.replace(/\s+/g, " ").trim().slice(0, 500);
        return { skills, summary };
    } catch (error) {
        console.log('Resume parsing failed', error.message);
        return { skills: [], summary: "" };
    }
};

export const register = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, password, role } = req.body;
         
        if (!fullname || !email || !phoneNumber || !password || !role) {
            return res.status(400).json({
                message: "Something is missing",
                success: false
            });
        };
        
        // Prevent admin registration through normal registration flow
        if (role === 'admin') {
            return res.status(403).json({
                message: "Admin accounts cannot be created through registration. Please contact system administrator.",
                success: false
            });
        }
        
        const file = req.file;
        let profilePhotoUrl = "";
        if (file) {
            const fileUri = getDataUri(file);
            const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
            profilePhotoUrl = cloudResponse.secure_url;
        }

        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({
                message: 'User already exist with this email.',
                success: false,
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            fullname,
            email,
            phoneNumber,
            password: hashedPassword,
            role,
            profile:{
                profilePhoto:profilePhotoUrl,
            }
        });

        return res.status(201).json({
            message: "Account created successfully.",
            success: true
        });
    } catch (error) {
        console.log(error);
    }
}
export const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;
        
        if (!email || !password || !role) {
            return res.status(400).json({
                message: "Something is missing",
                success: false
            });
        };
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            })
        }
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            })
        };
        // check role is correct or not
        if (role !== user.role) {
            return res.status(400).json({
                message: "Account doesn't exist with current role.",
                success: false
            })
        };

        const tokenData = {
            userId: user._id
        }
        const token = await jwt.sign(tokenData, process.env.SECRET_KEY, { expiresIn: '1d' });

        user = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            isApproved: user.isApproved,
            profile: user.profile,
            bookmarkedJobs: user.bookmarkedJobs || []
        }

        return res.status(200).cookie("token", token, { maxAge: 1 * 24 * 60 * 60 * 1000, httpsOnly: true, sameSite: 'strict' }).json({
            message: `Welcome back ${user.fullname}`,
            user,
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
export const logout = async (req, res) => {
    try {
        return res.status(200).cookie("token", "", { maxAge: 0 }).json({
            message: "Logged out successfully.",
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
export const updateProfile = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, bio, skills, highestQualification, experienceYears } = req.body;
        const file = req.file;
        let cloudResponse = null;
        let resumeInsights = { skills: [], summary: "" };

        if (file) {
            const fileUri = getDataUri(file);
            cloudResponse = await cloudinary.uploader.upload(fileUri.content);
            resumeInsights = await extractSkillsFromResume(file);
        }

        let skillsArray;
        if (skills) {
            if (Array.isArray(skills)) {
                skillsArray = skills;
            } else {
                skillsArray = skills.split(",").map(skill => skill.trim()).filter(Boolean);
            }
        }
        const userId = req.id; // middleware authentication
        let user = await User.findById(userId);

        if (!user) {
            return res.status(400).json({
                message: "User not found.",
                success: false
            })
        }
        // updating data
        if(fullname) user.fullname = fullname;
        if(email) user.email = email;
        if(phoneNumber)  user.phoneNumber = phoneNumber;
        if(bio) user.profile.bio = bio;
        if(skillsArray && skillsArray.length) user.profile.skills = skillsArray;
        if(typeof highestQualification === 'string' && highestQualification.trim()){
            user.profile.highestQualification = highestQualification.trim();
        }
        if(experienceYears !== undefined){
            const expNumber = Number(experienceYears);
            user.profile.experienceYears = Number.isNaN(expNumber) ? 0 : expNumber;
        }
      
        // resume comes later here...
        if(cloudResponse){
            user.profile.resume = cloudResponse.secure_url; // save the cloudinary url
            user.profile.resumeOriginalName = file.originalname; // Save the original file name
        }
        if (resumeInsights.skills.length) {
            user.profile.resumeSkills = resumeInsights.skills;
            user.profile.resumeLastParsed = new Date();
        }
        if (resumeInsights.summary) {
            user.profile.resumeExtract = resumeInsights.summary;
        }

        await user.save();

        user = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile,
            bookmarkedJobs: user.bookmarkedJobs || []
        }

        return res.status(200).json({
            message:"Profile updated successfully.",
            user,
            success:true
        })
    } catch (error) {
        console.log(error);
    }
}

// toggle bookmark for a job
export const toggleBookmark = async (req, res) => {
    try {
        const userId = req.id;
        const { jobId } = req.params;
        if (!jobId) {
            return res.status(400).json({ message: "jobId is required", success: false });
        }

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: "Job not found", success: false });
        }

        const user = await User.findById(userId);
        const exists = user.bookmarkedJobs?.some(id => id.toString() === jobId);
        if (exists) {
            user.bookmarkedJobs = user.bookmarkedJobs.filter(id => id.toString() !== jobId);
        } else {
            user.bookmarkedJobs = [...(user.bookmarkedJobs || []), jobId];
        }
        await user.save();
        return res.status(200).json({
            message: exists ? "Removed from bookmarks" : "Saved to bookmarks",
            bookmarkedJobs: user.bookmarkedJobs,
            success: true
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
}

export const getBookmarks = async (req, res) => {
    try {
        const userId = req.id;
        const user = await User.findById(userId).populate({ path: 'bookmarkedJobs', populate: { path: 'company' } });
        return res.status(200).json({
            bookmarks: user.bookmarkedJobs || [],
            success: true
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
}

export const getRecommendedJobs = async (req, res) => {
    try {
        const userId = req.id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        const skillSet = new Set([
            ...(user.profile?.resumeSkills || []),
            ...(user.profile?.skills || [])
        ].map(skill => String(skill).trim().toLowerCase()).filter(Boolean));

        if (!skillSet.size) {
            return res.status(200).json({ success: true, recommendations: [] });
        }

        const jobs = await Job.find({ status: 'active' }).populate('company');
        const scored = jobs.map(job => {
            const jobSkills = (job.requirements || []).map(req => String(req).trim().toLowerCase());
            const matches = jobSkills.filter(skill => skillSet.has(skill));
            return { job, score: matches.length };
        }).filter(item => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 10);

        return res.status(200).json({
            success: true,
            recommendations: scored.map(item => ({
                job: item.job,
                score: item.score
            }))
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const changeAdminPassword = async (req, res) => {
    try {
        const userId = req.id;
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: 'Both current and new passwords are required' });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long' });
        }
        const user = await User.findById(userId);
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Current password is incorrect' });
        }
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        return res.status(200).json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Admin: list pending recruiters
export const getPendingRecruiters = async (req, res) => {
    try {
        const users = await User.find({ role: 'recruiter', isApproved: false });
        return res.status(200).json({ success: true, users });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

// Admin: approve recruiter
export const approveRecruiter = async (req, res) => {
    try {
        const recruiterId = req.params.id;
        const user = await User.findById(recruiterId);
        if (!user || user.role !== 'recruiter') {
            return res.status(404).json({ success: false, message: 'Recruiter not found' });
        }
        user.isApproved = true;
        await user.save();
        emitToUser(user._id, 'recruiter:approved', { userId: user._id });
        return res.status(200).json({ success: true, message: 'Recruiter approved' });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}