import { createSlice } from "@reduxjs/toolkit";

const notificationSlice = createSlice({
    name: 'notification',
    initialState: {
        items: [],
        unreadCount: 0
    },
    reducers: {
        setNotifications: (state, action) => {
            state.items = action.payload.notifications || [];
            state.unreadCount = action.payload.unreadCount || 0;
        },
        addNotification: (state, action) => {
            state.items = [action.payload, ...state.items].slice(0, 50);
            state.unreadCount += 1;
        },
        markNotificationRead: (state, action) => {
            state.items = state.items.map(item => item._id === action.payload ? { ...item, read: true } : item);
            state.unreadCount = Math.max(0, state.unreadCount - 1);
        },
        markAllRead: (state) => {
            state.items = state.items.map(item => ({ ...item, read: true }));
            state.unreadCount = 0;
        }
    }
});

export const { setNotifications, addNotification, markNotificationRead, markAllRead } = notificationSlice.actions;
export default notificationSlice.reducer;


