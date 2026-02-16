import React, { useEffect, useState } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { USER_API_END_POINT } from '@/utils/constant';
import { useDispatch, useSelector } from 'react-redux';
import { setAdmin, setAdminLoading } from '@/redux/adminAuthSlice';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const AdminLogin = () => {
  const [input, setInput] = useState({ email: '', password: '' });
  const { loading, admin } = useSelector(store => store.adminAuth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const changeHandler = (e) => {
    setInput(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      dispatch(setAdminLoading(true));
      const res = await axios.post(`${USER_API_END_POINT}/login`, { ...input, role: 'admin' }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true
      });
      if (res.data.success) {
        dispatch(setAdmin(res.data.user));
        localStorage.setItem('adminSession', JSON.stringify(res.data.user));
        toast.success('Welcome back, Admin');
        navigate('/admin/dashboard');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to login');
    } finally {
      dispatch(setAdminLoading(false));
    }
  };

  useEffect(() => {
    if (admin?._id) {
      navigate('/admin/dashboard');
    }
  }, [admin, navigate]);

  return (
    <div className='min-h-screen bg-gray-50 flex items-center justify-center px-4'>
      <div className='w-full max-w-md bg-white border border-gray-200 rounded-2xl p-8 shadow-lg'>
        <div className='mb-6 text-center'>
          <h1 className='text-2xl font-semibold text-gray-900'>Admin Portal</h1>
          <p className='text-sm text-gray-500 mt-1'>Secure access for HireNest administrators</p>
        </div>
        <form onSubmit={submitHandler} className='space-y-4'>
          <div>
            <Label>Email</Label>
            <Input
              type='email'
              name='email'
              value={input.email}
              onChange={changeHandler}
              placeholder='admin@higenest.com'
              required
            />
          </div>
          <div>
            <Label>Password</Label>
            <Input
              type='password'
              name='password'
              value={input.password}
              onChange={changeHandler}
              placeholder='••••••••'
              required
            />
          </div>
          <div className='pt-2'>
            {loading ? (
              <Button className='w-full'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' /> Authenticating
              </Button>
            ) : (
              <Button type='submit' className='w-full bg-[#7209b7] hover:bg-[#5c0a94]'>
                Login as Admin
              </Button>
            )}
          </div>
        </form>
        <div className='mt-6 text-center'>
          <p className='text-xs text-gray-500'>Need to access the public site? <Link to='/' className='text-[#7209b7] underline'>Return home</Link></p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;


