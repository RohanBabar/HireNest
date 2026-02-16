# Admin Account Setup Guide

This guide explains how to create an admin account for the job portal application.

## Prerequisites

- MongoDB database is running and accessible
- Environment variables are configured (especially `MONGO_URI`)
- Node.js and npm are installed

## Method 1: Using the Script (Recommended)

The easiest way to create an admin account is using the provided script.

### Step 1: Navigate to the backend directory

```bash
cd backend
```

### Step 2: Run the admin creation script

You can create an admin account in three ways:

#### Option A: Using default credentials
```bash
npm run create-admin
```
This will create an admin with:
- Email: `admin@example.com`
- Password: `admin123`
- Name: `Admin User`
- Phone: `1234567890`

#### Option B: Using command line arguments
```bash
npm run create-admin <email> <password> <fullname> <phoneNumber>
```
Example:
```bash
npm run create-admin admin@jobportal.com mySecurePassword "Admin Name" 9876543210
```

#### Option C: Using environment variables
Set these in your `.env` file:
```
ADMIN_EMAIL=admin@jobportal.com
ADMIN_PASSWORD=yourSecurePassword
ADMIN_NAME=Admin Name
ADMIN_PHONE=9876543210
```
Then run:
```bash
npm run create-admin
```

### Step 3: Login as Admin

After creating the admin account, you can login using:
- The login API endpoint: `POST /api/v1/user/login`
- Body: `{ "email": "admin@example.com", "password": "admin123", "role": "admin" }`

**Important:** Change the default password after first login!

## Method 2: Using MongoDB directly

If you prefer to create an admin account directly in MongoDB:

1. Connect to your MongoDB database
2. Navigate to your database
3. Insert a user document in the `users` collection:

```javascript
db.users.insertOne({
  fullname: "Admin User",
  email: "admin@example.com",
  phoneNumber: 1234567890,
  password: "<hashed_password>", // Use bcrypt to hash your password
  role: "admin",
  isApproved: true,
  profile: {
    profilePhoto: ""
  },
  bookmarkedJobs: [],
  createdAt: new Date(),
  updatedAt: new Date()
})
```

**Note:** You'll need to hash the password using bcrypt with a salt rounds of 10.

## Security Notes

1. **Admin accounts cannot be created through the normal registration flow** - This is by design for security.
2. **Admin endpoints are protected** - Only users with `role: 'admin'` can access admin-specific endpoints.
3. **Change default passwords** - Always change default passwords immediately after creating an admin account.
4. **Limit admin accounts** - Only create admin accounts for trusted users.

## Admin Capabilities

Admins can:
- Approve/reject recruiter accounts
- View pending recruiter applications
- Access all admin-protected endpoints

## Troubleshooting

### Error: "Admin account already exists"
- An admin account with that email already exists
- Use a different email or delete the existing admin account

### Error: "MongoDB connection failed"
- Check your `MONGO_URI` in the `.env` file
- Ensure MongoDB is running and accessible

### Error: "User already exists with this email"
- A user with that email exists but with a different role
- Use a different email address

## Support

If you encounter any issues, check:
1. MongoDB connection string is correct
2. Environment variables are properly set
3. Node modules are installed (`npm install`)
4. Database permissions allow user creation


