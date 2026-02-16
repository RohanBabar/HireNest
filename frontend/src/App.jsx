import { createBrowserRouter, RouterProvider, Link } from 'react-router-dom'
import Navbar from './components/shared/Navbar'
import Login from './components/auth/Login'
import Signup from './components/auth/Signup'
import Home from './components/Home'
import Jobs from './components/Jobs'
import Browse from './components/Browse'
import Profile from './components/Profile'
import JobDescription from './components/JobDescription'
import Companies from './components/admin/Companies'
import CompanyCreate from './components/admin/CompanyCreate'
import CompanySetup from './components/admin/CompanySetup'
import AdminJobs from "./components/admin/AdminJobs";
import PostJob from './components/admin/PostJob'
import Applicants from './components/admin/Applicants'
import ProtectedRoute from './components/admin/ProtectedRoute'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { connectSocket, disconnectSocket } from './socket'
import { toast } from 'sonner'
import Messages from './components/Messages'
import Interview from './components/Interview'
import HRApproval from './components/admin/HRApproval'
import OfferLetters from './components/OfferLetters'
import Analytics from './components/admin/Analytics'
import AdminLogin from './components/admin/AdminLogin'
import AdminPrivateRoute from './components/admin/AdminPrivateRoute'
import AdminDashboard from './components/admin/AdminDashboard'
import axios from 'axios'
import { NOTIFICATION_API_END_POINT } from './utils/constant'
import { addNotification, setNotifications } from './redux/notificationSlice'


const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/admin/login',
    element: <AdminLogin />
  },
  {
    path: '/admin/dashboard',
    element: <AdminPrivateRoute><AdminDashboard/></AdminPrivateRoute>
  },
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/signup',
    element: <Signup />
  },
  {
    path: "/jobs",
    element: <Jobs />
  },
  {
    path: "/description/:id",
    element: <JobDescription />
  },
  {
    path: "/browse",
    element: <Browse />
  },
  {
    path: "/profile",
    element: <Profile />
  },
  {
    path: "/messages",
    element: <ProtectedRoute><Messages/></ProtectedRoute>
  },
  {
    path: "/interviews",
    element: <ProtectedRoute><Interview/></ProtectedRoute>
  },
  {
    path: "/offers",
    element: <ProtectedRoute><OfferLetters/></ProtectedRoute>
  },
  {
    path: "/admin/hr-approvals",
    element: <AdminPrivateRoute><HRApproval/></AdminPrivateRoute>
  },
  // admin ke liye yha se start hoga
  {
    path:"/admin/companies",
    element: <ProtectedRoute allowAdmin={true}><Companies/></ProtectedRoute>
  },
  {
    path:"/admin/companies/create",
    element: <ProtectedRoute allowAdmin={true}><CompanyCreate/></ProtectedRoute> 
  },
  {
    path:"/admin/companies/:id",
    element:<ProtectedRoute allowAdmin={true}><CompanySetup/></ProtectedRoute> 
  },
  {
    path:"/admin/jobs",
    element:<ProtectedRoute allowAdmin={true}><AdminJobs/></ProtectedRoute> 
  },
  {
    path:"/admin/analytics",
    element:<ProtectedRoute allowAdmin={true}><Analytics/></ProtectedRoute>
  },
  {
    path:"/admin/jobs/create",
    element:<ProtectedRoute allowAdmin={true}><PostJob/></ProtectedRoute> 
  },
  {
    path:"/admin/jobs/:id/applicants",
    element:<ProtectedRoute allowAdmin={true}><Applicants/></ProtectedRoute> 
  },
  {
    path: "*",
    element: <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
        <p className="text-gray-600 mb-4">The page you're looking for doesn't exist.</p>
        <Link to="/" className="text-blue-600 hover:underline">Go to Home</Link>
      </div>
    </div>
  },

])
function App() {
  const { user } = useSelector(store => store.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    const loadNotifications = async () => {
      if (!user?._id) return;
      try {
        const res = await axios.get(`${NOTIFICATION_API_END_POINT}`, { withCredentials: true });
        if (res.data.success) {
          dispatch(setNotifications({ notifications: res.data.notifications, unreadCount: res.data.unreadCount }));
        }
      } catch (error) {
        console.log(error);
      }
    };
    loadNotifications();
  }, [user?._id, dispatch]);

  useEffect(() => {
    if (user?._id) {
      const s = connectSocket(user._id);
      if (s) {
        const onApplicationNew = () => toast.success('New application received');
        const onApplicationStatus = (payload) => toast.success(`Application ${payload.status}`);
        const onNotification = (notification) => {
          dispatch(addNotification(notification));
          if (notification.type !== 'application') {
            toast(notification.title || 'New notification');
          }
        };
        const onInterviewScheduled = () => toast.success('Interview update received');
        const onInterviewUpdated = () => toast.success('Interview update received');
        const onOfferIssued = () => toast.success('Offer letter received');
        const onOfferResponded = () => toast.success('Offer response received');

        s.off('application:new');
        s.off('application:status');
        s.off('notification:new');
        s.off('interview:scheduled');
        s.off('interview:updated');
        s.off('offer:issued');
        s.off('offer:responded');

        s.on('application:new', onApplicationNew);
        s.on('application:status', onApplicationStatus);
        s.on('notification:new', onNotification);
        s.on('interview:scheduled', onInterviewScheduled);
        s.on('interview:updated', onInterviewUpdated);
        s.on('offer:issued', onOfferIssued);
        s.on('offer:responded', onOfferResponded);

        return () => {
          s.off('application:new', onApplicationNew);
          s.off('application:status', onApplicationStatus);
          s.off('notification:new', onNotification);
          s.off('interview:scheduled', onInterviewScheduled);
          s.off('interview:updated', onInterviewUpdated);
          s.off('offer:issued', onOfferIssued);
          s.off('offer:responded', onOfferResponded);
        };
      }
    } else {
      // Disconnect socket when user logs out
      disconnectSocket();
    }
  }, [user?._id, dispatch]);

  return (
    <div>
      <RouterProvider router={appRouter} />
      {/* Quick link to messages route for ad-hoc testing */}
      {/* You can add a nav link later; route registered below */}
    </div>
  )
}

export default App
