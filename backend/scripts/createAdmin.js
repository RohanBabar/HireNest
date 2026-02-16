import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";

dotenv.config({});

const createAdmin = async () => {
    try {
        // Connect to database
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB connected successfully');
        
        // Get admin details from command line arguments or use defaults
        const args = process.argv.slice(2);
        const email = args[0] || process.env.ADMIN_EMAIL || 'admin@example.com';
        const password = args[1] || process.env.ADMIN_PASSWORD || 'admin123';
        const fullname = args[2] || process.env.ADMIN_NAME || 'Admin User';
        const phoneNumber = args[3] || process.env.ADMIN_PHONE || 1234567890;

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email, role: 'admin' });
        if (existingAdmin) {
            console.log('❌ Admin account already exists with this email:', email);
            process.exit(1);
        }

        // Check if email is already used by another role
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            console.log('❌ User already exists with this email:', email);
            process.exit(1);
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create admin user
        const admin = await User.create({
            fullname,
            email,
            phoneNumber: parseInt(phoneNumber),
            password: hashedPassword,
            role: 'admin',
            isApproved: true, // Admin is auto-approved
            profile: {
                profilePhoto: "" // Admin doesn't need profile photo initially
            }
        });

        console.log('✅ Admin account created successfully!');
        console.log('📧 Email:', email);
        console.log('👤 Name:', fullname);
        console.log('🔑 Password:', password);
        console.log('⚠️  Please change the password after first login!');
        
        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating admin account:', error.message);
        await mongoose.connection.close();
        process.exit(1);
    }
};

createAdmin();

