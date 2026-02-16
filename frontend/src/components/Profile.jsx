import React, { useEffect, useState } from 'react'
import Navbar from './shared/Navbar'
import { Avatar, AvatarImage } from './ui/avatar'
import { Button } from './ui/button'
import { Contact, Mail, Pen } from 'lucide-react'
import { Badge } from './ui/badge'
import { Label } from './ui/label'
import AppliedJobTable from './AppliedJobTable'
import UpdateProfileDialog from './UpdateProfileDialog'
import { useSelector } from 'react-redux'
import useGetAppliedJobs from '@/hooks/useGetAppliedJobs'
import axios from 'axios'
import { USER_API_END_POINT } from '@/utils/constant'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { Link } from 'react-router-dom'

const Profile = () => {
    useGetAppliedJobs();
    const [open, setOpen] = useState(false);
    const {user} = useSelector(store=>store.auth);
    const [bookmarks, setBookmarks] = useState([]);
    const [recommendations, setRecommendations] = useState([]);

    useEffect(() => {
        const loadLists = async () => {
            if (!user?._id) return;
            try {
                const [bookmarkRes, recRes] = await Promise.all([
                    axios.get(`${USER_API_END_POINT}/bookmarks`, { withCredentials: true }),
                    user?.role === 'student' ? axios.get(`${USER_API_END_POINT}/recommendations`, { withCredentials: true }) : Promise.resolve({ data: { success: false, recommendations: [] } })
                ]);
                if (bookmarkRes.data.success) setBookmarks(bookmarkRes.data.bookmarks);
                if (recRes.data.success) setRecommendations(recRes.data.recommendations || []);
            } catch (error) {
                console.log(error);
            }
        };
        loadLists();
    }, [user?._id]);

    return (
        <div>
            <Navbar />
            <div className='max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl my-5 p-8'>
                <div className='flex justify-between'>
                    <div className='flex items-center gap-4'>
                        <Avatar className="h-24 w-24">
                            <AvatarImage src="https://www.shutterstock.com/image-vector/circle-line-simple-design-logo-600nw-2174926871.jpg" alt="profile" />
                        </Avatar>
                        <div>
                            <h1 className='font-medium text-xl'>{user?.fullname}</h1>
                            <p>{user?.profile?.bio}</p>
                        </div>
                    </div>
                    <Button onClick={() => setOpen(true)} className="text-right" variant="outline"><Pen /></Button>
                </div>
                <div className='my-5'>
                    <div className='flex items-center gap-3 my-2'>
                        <Mail />
                        <span>{user?.email}</span>
                    </div>
                    <div className='flex items-center gap-3 my-2'>
                        <Contact />
                        <span>{user?.phoneNumber}</span>
                    </div>
                </div>
                <div className='my-5'>
                    <h1>Skills</h1>
                    <div className='flex items-center gap-1'>
                        {
                            user?.profile?.skills.length !== 0 ? user?.profile?.skills.map((item, index) => <Badge key={index}>{item}</Badge>) : <span>NA</span>
                        }
                    </div>
                </div>
                <div className='grid w-full max-w-sm items-center gap-1.5'>
                    <Label className="text-md font-bold">Resume</Label>
                    {
                        user?.profile?.resume ? <a target='blank' href={user?.profile?.resume} className='text-blue-500 w-full hover:underline cursor-pointer'>{user?.profile?.resumeOriginalName}</a> : <span>NA</span>
                    }
                </div>
                <div className='mt-6'>
                    <h2 className='font-bold text-lg mb-2'>Resume Insights</h2>
                    <p className='text-sm text-gray-600'>Last Parsed: {user?.profile?.resumeLastParsed ? new Date(user.profile.resumeLastParsed).toLocaleDateString() : 'NA'}</p>
                    <div className='flex flex-wrap gap-2 my-3'>
                        {(user?.profile?.resumeSkills || []).length ? user.profile.resumeSkills.map((skill, idx) => (
                            <Badge key={idx} variant="secondary">{skill}</Badge>
                        )) : <span className='text-sm text-gray-500'>No extracted skills yet. Upload a resume to generate insights.</span>}
                    </div>
                    {user?.profile?.resumeExtract && (
                        <p className='text-sm text-gray-700 bg-gray-50 p-3 rounded-md'>{user.profile.resumeExtract}</p>
                    )}
                </div>
            </div>
            <div className='max-w-4xl mx-auto bg-white rounded-2xl'>
                <h1 className='font-bold text-lg my-5'>Applied Jobs</h1>
                {/* Applied Job Table   */}
                <AppliedJobTable />
            </div>
            <div className='max-w-4xl mx-auto bg-white rounded-2xl mt-6 p-6'>
                <h2 className='font-bold text-lg mb-3'>Saved Jobs</h2>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Role</TableHead>
                            <TableHead>Company</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Salary</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {bookmarks.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className='text-center text-sm text-gray-500'>No saved jobs yet.</TableCell>
                            </TableRow>
                        ) : (
                            bookmarks.map(job => (
                                <TableRow key={job._id}>
                                    <TableCell>{job.title}</TableCell>
                                    <TableCell>{job.company?.name}</TableCell>
                                    <TableCell>{job.location}</TableCell>
                                    <TableCell>{job.salary} LPA</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
            {recommendations.length > 0 && (
                <div className='max-w-4xl mx-auto bg-white rounded-2xl mt-6 p-6'>
                    <h2 className='font-bold text-lg mb-4'>Recommended for You</h2>
                    <div className='space-y-3'>
                        {recommendations.map(item => (
                            <div key={item.job._id} className='border rounded-md p-3 flex justify-between items-center'>
                                <div>
                                    <p className='font-semibold'>{item.job.title}</p>
                                    <p className='text-sm text-gray-600'>{item.job.company?.name} • {item.job.location}</p>
                                    <p className='text-xs text-gray-500'>Matched skills: {item.score}</p>
                                </div>
                                <Button asChild variant='outline'>
                                    <Link to={`/description/${item.job._id}`}>View</Link>
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            <UpdateProfileDialog open={open} setOpen={setOpen}/>
        </div>
    )
}

export default Profile