import React, { useCallback, useEffect, useRef, useState } from 'react'
import Navbar from './shared/Navbar'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { MESSAGE_API_END_POINT } from '@/utils/constant'
import { getSocket } from '@/socket'
import { toast } from 'sonner'

const Messages = () => {
  const { user } = useSelector(store => store.auth);
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [newReceiver, setNewReceiver] = useState("");
  const endRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await axios.get(`${MESSAGE_API_END_POINT}`, { withCredentials: true });
      if (res.data.success) {
        setConversations(res.data.conversations);
      }
    } catch (error) {
      console.log(error);
    }
  }, []);

  const fetchConversation = useCallback(async (uid) => {
    if (!uid) return;
    const res = await axios.get(`${MESSAGE_API_END_POINT}/${uid}`, { withCredentials: true });
    if (res.data.success) setMessages(res.data.messages);
  }, []);

  const send = async () => {
    const receiverId = selected?.user?._id || newReceiver;
    if (!text || !receiverId) {
      toast.error('Select a user to chat with.');
      return;
    }
    const res = await axios.post(`${MESSAGE_API_END_POINT}/send`, { receiver: receiverId, text }, { withCredentials: true });
    if (res.data.success) {
      setMessages(prev => [...prev, res.data.data]);
      setText("");
      setNewReceiver("");
      loadConversations();
    }
  }

  useEffect(() => { loadConversations(); }, [loadConversations]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages]);

  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const handler = (msg) => {
      if (![msg.sender, msg.receiver].includes(user?._id)) return;
      if (selected?.user?._id && (msg.sender === selected.user._id || msg.receiver === selected.user._id)) {
        setMessages(prev => [...prev, msg]);
      }
      loadConversations();
    };
    s.on('message:new', handler);
    return () => { s.off('message:new', handler) };
  }, [selected?.user?._id, user?._id, loadConversations]);

  const startNew = () => {
    if (!newReceiver) return;
    const existing = conversations.find(conv => conv.user?._id === newReceiver);
    if (existing) {
      setSelected(existing);
      fetchConversation(existing.user._id);
    } else {
      setSelected({ user: { _id: newReceiver, fullname: 'New conversation' } });
      setMessages([]);
    }
  };

  const selectConversation = (conv) => {
    setSelected(conv);
    fetchConversation(conv.user?._id);
  };

  return (
    <div>
      <Navbar />
      <div className='max-w-6xl mx-auto my-6 bg-white border rounded-lg flex min-h-[70vh]'>
        <div className='w-1/3 border-r p-4'>
          <div className='flex gap-2 mb-3'>
            <Input placeholder='User ID' value={newReceiver} onChange={(e)=>setNewReceiver(e.target.value)} />
            <Button variant='outline' onClick={startNew}>Start</Button>
          </div>
          <div className='space-y-2 max-h-[60vh] overflow-y-auto'>
            {conversations.map(conv => (
              <div
                key={conv.user?._id}
                onClick={()=>selectConversation(conv)}
                className={`p-3 rounded-md cursor-pointer ${selected?.user?._id === conv.user?._id ? 'bg-purple-50 border border-purple-200' : 'bg-gray-50'}`}
              >
                <p className='font-medium text-sm'>{conv.user?.fullname || conv.user?.email}</p>
                <p className='text-xs text-gray-500 truncate'>{conv.lastMessage}</p>
              </div>
            ))}
            {conversations.length === 0 && <p className='text-sm text-gray-400'>No conversations yet.</p>}
          </div>
        </div>
        <div className='flex-1 flex flex-col'>
          <div className='border-b p-4 font-semibold'>{selected ? (selected.user?.fullname || selected.user?._id) : 'Select a conversation'}</div>
          <div className='flex-1 overflow-y-auto p-4'>
            {messages.map(m => (
              <div key={m._id} className={`my-2 flex ${m.sender === user?._id ? 'justify-end' : 'justify-start'}`}>
                <span className={`px-3 py-2 rounded-lg text-sm ${m.sender === user?._id ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-900'}`}>
                  {m.text}
                </span>
              </div>
            ))}
            <div ref={endRef}></div>
          </div>
          <div className='border-t p-4 flex gap-2'>
            <Input placeholder='Type a message' value={text} onChange={(e) => setText(e.target.value)} />
            <Button onClick={send} disabled={!selected && !newReceiver}>Send</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Messages





