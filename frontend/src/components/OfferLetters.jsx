import React, { useEffect, useState } from 'react'
import Navbar from './shared/Navbar'
import { Input } from './ui/input'
import { Button } from './ui/button'
import axios from 'axios'
import { OFFER_API_END_POINT } from '@/utils/constant'
import { toast } from 'sonner'
import { useSelector } from 'react-redux'

const OfferLetters = () => {
  const [applicationId, setApplicationId] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [salary, setSalary] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [offers, setOffers] = useState([]);
  const { user } = useSelector(store => store.auth);
  const isRecruiter = user?.role === 'recruiter' || user?.role === 'admin';

  const load = async () => {
    const res = await axios.get(`${OFFER_API_END_POINT}`, { withCredentials: true });
    if (res.data.success) setOffers(res.data.offers);
  }

  const create = async () => {
    try {
      const res = await axios.post(`${OFFER_API_END_POINT}`, { applicationId, roleTitle, salary, joiningDate }, { withCredentials: true });
      if (res.data.success) { toast.success('Offer generated'); load(); }
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  }

  const respond = async (id, status) => {
    const res = await axios.post(`${OFFER_API_END_POINT}/${id}/status`, { status }, { withCredentials: true });
    if (res.data.success) { toast.success('Updated'); load(); }
  }

  useEffect(() => { load() }, []);

  return (
    <div>
      <Navbar />
      <div className='max-w-5xl mx-auto my-8'>
        {isRecruiter && (
          <>
            <div className='grid grid-cols-4 gap-2 mb-3'>
              <Input placeholder='Application ID' value={applicationId} onChange={(e)=>setApplicationId(e.target.value)} />
              <Input placeholder='Role Title' value={roleTitle} onChange={(e)=>setRoleTitle(e.target.value)} />
              <Input placeholder='Salary (LPA)' value={salary} onChange={(e)=>setSalary(e.target.value)} />
              <Input type='date' value={joiningDate} onChange={(e)=>setJoiningDate(e.target.value)} />
            </div>
            <Button className='mb-6 bg-[#7209b7]' onClick={create}>Generate Offer</Button>
          </>
        )}

        <div className='bg-white border rounded-md'>
          {offers.length === 0 ? <div className='p-4'>No offers</div> : (
            <div className='divide-y'>
              {offers.map(o => (
                <div key={o._id} className='p-4 flex items-center justify-between'>
                  <div>
                    <div className='font-medium'>{o.roleTitle} — {o.salary} LPA</div>
                    <div className='text-sm text-gray-600'>Joining: {new Date(o.joiningDate).toDateString()} — Status: {o.status}</div>
                    <div className='text-xs text-gray-500'>Application: {o.application} • Candidate: {o.candidate}</div>
                    <a className='text-blue-600 text-sm' href={`${OFFER_API_END_POINT}/${o._id}/pdf`} target='_blank' rel='noreferrer'>Download PDF</a>
                  </div>
                  {!isRecruiter && (
                    <div className='flex gap-2'>
                      <Button variant='outline' onClick={()=>respond(o._id,'accepted')}>Accept</Button>
                      <Button variant='outline' onClick={()=>respond(o._id,'declined')}>Decline</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OfferLetters





