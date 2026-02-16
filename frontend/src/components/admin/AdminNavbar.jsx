import React, { useState } from 'react';
import { Button } from '../ui/button';
import { useDispatch, useSelector } from 'react-redux';
import { clearAdmin } from '@/redux/adminAuthSlice';
import axios from 'axios';
import { USER_API_END_POINT } from '@/utils/constant';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

const AdminNavbar = () => {
  const { admin } = useSelector(store => store.adminAuth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const logoutHandler = async () => {
    try {
      await axios.get(`${USER_API_END_POINT}/logout`, { withCredentials: true });
    } catch (error) {
      // ignore network errors and still clear state
    } finally {
      dispatch(clearAdmin());
      localStorage.removeItem('adminSession');
      toast.success('Admin logged out');
      navigate('/admin/login');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    try {
      setSaving(true);
      const res = await axios.post(`${USER_API_END_POINT}/admin/change-password`, {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      }, { withCredentials: true });
      if (res.data.success) {
        toast.success('Password updated');
        setShowDialog(false);
        setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to update password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className='bg-white border-b border-gray-200'>
        <div className='max-w-6xl mx-auto h-16 flex items-center justify-between px-4'>
          <div>
            <h1 className='text-xl font-semibold text-gray-900'>HireNest Admin</h1>
          </div>
          <div className='flex items-center gap-3'>
            <div className='text-right'>
              <p className='text-sm font-medium text-gray-900'>{admin?.fullname}</p>
              <p className='text-xs text-gray-500 capitalize'>{admin?.role}</p>
            </div>
            <Button variant='outline' onClick={() => setShowDialog(true)}>Change Password</Button>
            <Button variant='outline' onClick={logoutHandler}>Logout</Button>
          </div>
        </div>
      </header>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Password</DialogTitle>
          </DialogHeader>
          <form onSubmit={changePassword}>
            <div className='space-y-4 py-2'>
              <div>
                <Label>Current Password</Label>
                <Input
                  type='password'
                  value={form.currentPassword}
                  onChange={(e)=>setForm({...form, currentPassword: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>New Password</Label>
                <Input
                  type='password'
                  value={form.newPassword}
                  onChange={(e)=>setForm({...form, newPassword: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Confirm New Password</Label>
                <Input
                  type='password'
                  value={form.confirmPassword}
                  onChange={(e)=>setForm({...form, confirmPassword: e.target.value})}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type='button' variant='ghost' onClick={()=>setShowDialog(false)}>Cancel</Button>
              <Button type='submit' disabled={saving}>
                {saving ? 'Saving...' : 'Update Password'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminNavbar;


