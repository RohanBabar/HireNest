import React, { useEffect, useState } from 'react'
import Navbar from './shared/Navbar'
import { Input } from './ui/input'
import { Button } from './ui/button'
import axios from 'axios'
import { INTERVIEW_API_END_POINT } from '@/utils/constant'
import { toast } from 'sonner'
import { getSocket } from '@/socket'
import { useSelector } from 'react-redux'

const Interview = () => {
  const [applicationId, setApplicationId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [notes, setNotes] = useState("");
  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");
  const { user } = useSelector(store => store.auth);

  const load = async () => {
    const res = await axios.get(`${INTERVIEW_API_END_POINT}`, { withCredentials: true });
    if (res.data.success) {
      setList(res.data.interviews);
      if (!selected && res.data.interviews.length) {
        setSelected(res.data.interviews[0]);
      } else if (selected) {
        const updated = res.data.interviews.find(i => i._id === selected._id);
        if (updated) setSelected(updated);
      }
    }
  }

  const create = async () => {
    try {
      const res = await axios.post(`${INTERVIEW_API_END_POINT}`, { applicationId, scheduledAt, meetingLink, notes }, { withCredentials: true });
      if (res.data.success) {
        toast.success('Interview scheduled');
        setApplicationId(""); setScheduledAt(""); setMeetingLink(""); setNotes("");
        load();
      }
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  }

  const submitMessage = async () => {
    if (!selected || !message) return;
    try {
      const res = await axios.post(`${INTERVIEW_API_END_POINT}/${selected._id}/comment`, { message }, { withCredentials: true });
      if (res.data.success) {
        setSelected(prev => ({ ...prev, communications: res.data.communications }));
        setList(prev => prev.map(item => item._id === selected._id ? { ...item, communications: res.data.communications } : item));
        setMessage("");
      }
    } catch (error) {
      toast.error('Unable to send message');
    }
  }

  useEffect(() => { load() }, []);

  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const handler = (payload) => {
      if (payload.interviewId === selected?._id) {
        setSelected(prev => prev ? ({
          ...prev,
          communications: [...(prev.communications || []), {
            _id: Date.now(),
            sender: { _id: payload.sender },
            message: payload.message,
            createdAt: new Date().toISOString()
          }]
        }) : prev);
      }
      load();
    };
    s.on('interview:message', handler);
    return () => { s.off('interview:message', handler); }
  }, [selected?._id]);

  return (
    <div>
      <Navbar />
      <div className='max-w-6xl mx-auto my-6 space-y-6'>
        <div className='bg-white border rounded-lg p-4'>
          <h2 className='font-semibold mb-3'>Schedule Interview</h2>
          <div className='grid grid-cols-1 md:grid-cols-4 gap-2 mb-4'>
            <Input placeholder='Application ID' value={applicationId} onChange={(e)=>setApplicationId(e.target.value)} />
            <Input type='datetime-local' value={scheduledAt} onChange={(e)=>setScheduledAt(e.target.value)} />
            <Input placeholder='Meeting link' value={meetingLink} onChange={(e)=>setMeetingLink(e.target.value)} />
            <Button onClick={create}>Schedule</Button>
          </div>
          <textarea className='mb-4 border rounded-md w-full p-2 text-sm' placeholder='Notes (optional)' value={notes} onChange={(e)=>setNotes(e.target.value)} />
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          <div className='bg-white border rounded-lg p-4 max-h-[65vh] overflow-y-auto'>
            <h3 className='font-semibold mb-3'>Your Interviews</h3>
            {list.length === 0 && <p className='text-sm text-gray-500'>No interviews scheduled.</p>}
            <div className='space-y-2'>
              {list.map(i => (
                <div
                  key={i._id}
                  onClick={()=>setSelected(i)}
                  className={`p-3 border rounded-md cursor-pointer ${selected?._id === i._id ? 'border-purple-500 bg-purple-50' : ''}`}
                >
                  <p className='font-medium text-sm'>{i.job?.title}</p>
                  <p className='text-xs text-gray-500'>{new Date(i.scheduledAt).toLocaleString()}</p>
                  <p className='text-xs text-gray-500 capitalize'>{i.status}</p>
                </div>
              ))}
            </div>
          </div>
          <div className='bg-white border rounded-lg p-4 col-span-2 flex flex-col'>
            {selected ? (
              <>
                <div className='mb-3'>
                  <h3 className='font-semibold text-lg'>{selected.job?.title}</h3>
                  <p className='text-sm text-gray-600'>Scheduled: {new Date(selected.scheduledAt).toLocaleString()}</p>
                  {selected.meetingLink && <a className='text-sm text-blue-600' href={selected.meetingLink} target='_blank' rel='noreferrer'>Join Meeting</a>}
                  {selected.notes && <p className='text-sm text-gray-600 mt-2'>Notes: {selected.notes}</p>}
                </div>
                <div className='flex-1 border rounded-md p-3 overflow-y-auto space-y-2'>
                  {(selected.communications || []).length === 0 && <p className='text-sm text-gray-500'>No conversation yet.</p>}
                  {(selected.communications || []).map(msg => (
                    <div key={msg._id || msg.createdAt} className={`text-sm ${msg.sender?._id === user?._id ? 'text-right' : 'text-left'}`}>
                      <span className={`inline-block px-3 py-2 rounded-lg ${msg.sender?._id === user?._id ? 'bg-purple-600 text-white' : 'bg-gray-100'}`}>
                        {msg.message}
                      </span>
                      <p className='text-[10px] text-gray-400'>{new Date(msg.createdAt).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
                <div className='flex gap-2 mt-3'>
                  <Input placeholder='Share update' value={message} onChange={(e)=>setMessage(e.target.value)} />
                  <Button onClick={submitMessage}>Send</Button>
                </div>
              </>
            ) : (
              <p className='text-sm text-gray-500'>Select an interview to view details.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Interview





