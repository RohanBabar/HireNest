import React, { useEffect, useState } from 'react'
import AdminNavbar from './AdminNavbar'
import { Button } from '../ui/button'
import axios from 'axios'
import { USER_API_END_POINT } from '@/utils/constant'
import { toast } from 'sonner'

const HRApproval = () => {
  const [users, setUsers] = useState([]);

  const load = async () => {
    const res = await axios.get(`${USER_API_END_POINT}/recruiters/pending`, { withCredentials: true });
    if (res.data.success) setUsers(res.data.users);
  }

  const approve = async (id) => {
    const res = await axios.post(`${USER_API_END_POINT}/recruiters/${id}/approve`, {}, { withCredentials: true });
    if (res.data.success) { toast.success('Approved'); load(); }
  }

  useEffect(() => { load() }, []);

  return (
    <div className='min-h-screen bg-gray-50'>
      <AdminNavbar />
      <div className='max-w-5xl mx-auto my-8 px-4'>
        <h2 className='text-xl font-semibold mb-4'>Pending Recruiter Approvals</h2>
        <div className='bg-white border rounded-md'>
          {users.length === 0 ? <div className='p-4'>No pending approvals</div> : (
            <div className='divide-y'>
              {users.map(u => (
                <div key={u._id} className='p-4 flex items-center justify-between'>
                  <div>
                    <div className='font-medium'>{u.fullname}</div>
                    <div className='text-sm text-gray-600'>{u.email}</div>
                  </div>
                  <Button onClick={()=>approve(u._id)} className='bg-[#7209b7]'>Approve</Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default HRApproval





