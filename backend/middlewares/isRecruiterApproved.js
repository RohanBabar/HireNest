import { User } from "../models/user.model.js";

const isRecruiterApproved = async (req, res, next) => {
    try {
        const user = await User.findById(req.id);
        if (!user) {
            return res.status(403).json({ message: 'User not found', success: false });
        }
        
        // Allow admin users (they have all privileges)
        if (user.role === 'admin') {
            return next();
        }
        
        // For recruiters, check if they're approved
        if (user.role !== 'recruiter') {
            return res.status(403).json({ message: 'Only recruiters or admins allowed', success: false });
        }
        
        if (!user.isApproved) {
            return res.status(403).json({ message: 'Recruiter account pending approval', success: false });
        }
        
        next();
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error', success: false });
    }
}

export default isRecruiterApproved;




