import React, { useState } from 'react'
import { Button } from './ui/button'
import { Bookmark } from 'lucide-react'
import { Avatar, AvatarImage } from './ui/avatar'
import { Badge } from './ui/badge'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { USER_API_END_POINT } from '@/utils/constant'
import { toast } from 'sonner'
import { useDispatch, useSelector } from 'react-redux'
import { setUser } from '@/redux/authSlice'

const Job = ({job}) => {
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);
    const dispatch = useDispatch();
    const { user } = useSelector(store => store.auth);
    const isBookmarked = user?.bookmarkedJobs?.some(id => id === job?._id);
    // const jobId = "lsekdhjgdsnfvsdkjf";

    const daysAgoFunction = (mongodbTime) => {
        const createdAt = new Date(mongodbTime);
        const currentTime = new Date();
        const timeDifference = currentTime - createdAt;
        return Math.floor(timeDifference/(1000*24*60*60));
    }
    
    const toggleBookmark = async () => {
        if (!user?._id) {
            toast.error('Login to save jobs');
            return;
        }
        try {
            setSaving(true);
            const res = await axios.post(`${USER_API_END_POINT}/bookmark/${job?._id}`, {}, { withCredentials: true });
            if (res.data.success) {
                toast.success(res.data.message);
                dispatch(setUser({ ...user, bookmarkedJobs: res.data.bookmarkedJobs }));
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to update bookmark');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className='p-5 rounded-md shadow-xl bg-white border border-gray-100'>
            <div className='flex items-center justify-between'>
                <p className='text-sm text-gray-500'>{daysAgoFunction(job?.createdAt) === 0 ? "Today" : `${daysAgoFunction(job?.createdAt)} days ago`}</p>
                <Button onClick={toggleBookmark} disabled={saving} variant="outline" className="rounded-full" size="icon">
                    <Bookmark className={`${isBookmarked ? 'text-[#7209b7] fill-[#7209b7]' : ''}`} />
                </Button>
            </div>

            <div className='flex items-center gap-2 my-2'>
                <Button className="p-6" variant="outline" size="icon">
                    <Avatar>
                        <AvatarImage src={job?.company?.logo} />
                    </Avatar>
                </Button>
                <div>
                    <h1 className='font-medium text-lg'>{job?.company?.name}</h1>
                    <p className='text-sm text-gray-500'>India</p>
                </div>
            </div>

            <div>
                <h1 className='font-bold text-lg my-2'>{job?.title}</h1>
                <p className='text-sm text-gray-600'>{job?.description}</p>
            </div>
            <div className='flex items-center gap-2 mt-4'>
                <Badge className={'text-blue-700 font-bold'} variant="ghost">{job?.position} Positions</Badge>
                <Badge className={'text-[#F83002] font-bold'} variant="ghost">{job?.jobType}</Badge>
                <Badge className={'text-[#7209b7] font-bold'} variant="ghost">{job?.salary}LPA</Badge>
            </div>
            <div className='flex items-center gap-4 mt-4'>
                <Button onClick={()=> navigate(`/description/${job?._id}`)} variant="outline">Details</Button>
                <Button onClick={toggleBookmark} disabled={saving} className="bg-[#7209b7]">
                    {isBookmarked ? 'Saved' : 'Save For Later'}
                </Button>
            </div>
        </div>
    )
}

export default Job