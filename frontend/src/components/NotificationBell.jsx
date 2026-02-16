import React, { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import axios from 'axios';
import { NOTIFICATION_API_END_POINT } from '@/utils/constant';
import { markAllRead, markNotificationRead } from '@/redux/notificationSlice';
import { toast } from 'sonner';

const NotificationBell = () => {
  const { items, unreadCount } = useSelector(store => store.notification);
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();

  const markAll = async () => {
    try {
      await axios.post(`${NOTIFICATION_API_END_POINT}/read-all`, {}, { withCredentials: true });
      dispatch(markAllRead());
    } catch (error) {
      console.log(error);
    }
  };

  const markSingle = async (id) => {
    try {
      await axios.post(`${NOTIFICATION_API_END_POINT}/${id}/read`, {}, { withCredentials: true });
      dispatch(markNotificationRead(id));
    } catch (error) {
      toast.error('Unable to mark notification');
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="relative p-2 rounded-full hover:bg-gray-100">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1">
              {unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold">Notifications</h4>
          <Button variant="ghost" size="sm" onClick={markAll} disabled={!unreadCount}>
            <Check className="h-4 w-4 mr-1" /> Mark all
          </Button>
        </div>
        <div className="max-h-80 overflow-y-auto space-y-2">
          {items.length === 0 && <p className="text-sm text-gray-500">No notifications yet.</p>}
          {items.map(notif => (
            <div
              key={notif._id}
              className={`border rounded-md p-3 ${notif.read ? 'bg-white' : 'bg-purple-50'}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{notif.title}</p>
                  <p className="text-xs text-gray-600">{notif.message}</p>
                </div>
                {!notif.read && (
                  <button onClick={() => markSingle(notif._id)} className="text-xs text-purple-600">
                    Mark
                  </button>
                )}
              </div>
              <p className="text-[10px] text-gray-400 mt-1">
                {new Date(notif.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;


