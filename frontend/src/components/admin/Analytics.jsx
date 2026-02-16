import React, { useEffect, useState } from 'react'
import Navbar from '../shared/Navbar'
import axios from 'axios'
import { ANALYTICS_API_END_POINT } from '@/utils/constant'
import { useSelector } from 'react-redux'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts'

const Analytics = () => {
  const [data, setData] = useState(null);
  const { user } = useSelector(store => store.auth);
  const isAdmin = user?.role === 'admin';
  const COLORS = ['#7209b7', '#4361ee', '#4cc9f0', '#f72585', '#b5179e'];
  const jobTypeData = data?.jobsByType || [];
  const trendData = data?.applicationsTrend || [];
  const perDayData = data?.perDay || [];

  useEffect(() => {
    const load = async () => {
      try {
        const endpoint = isAdmin ? `${ANALYTICS_API_END_POINT}/admin/overview` : `${ANALYTICS_API_END_POINT}/recruiter/summary`;
        const res = await axios.get(endpoint, { withCredentials: true });
        if (res.data.success) setData(res.data.data);
      } catch (error) {
        console.log(error);
      }
    };
    load();
  }, [isAdmin]);

  return (
    <div>
      <Navbar />
      <div className='max-w-6xl mx-auto my-8'>
        <h2 className='text-xl font-semibold mb-4'>Analytics {isAdmin ? '' : '(last 30 days)'}</h2>
        {!data ? <div>Loading...</div> : (
          <>
            {isAdmin ? (
              <>
                <div className='grid grid-cols-4 gap-4'>
                  <div className='p-4 bg-white border rounded-md'>
                    <div className='text-sm text-gray-600'>Users</div>
                    <div className='text-2xl font-bold'>{data.totalUsers}</div>
                    <p className='text-xs text-gray-500'>Students: {data.totalStudents} • HR: {data.totalRecruiters}</p>
                  </div>
                  <div className='p-4 bg-white border rounded-md'>
                    <div className='text-sm text-gray-600'>Jobs</div>
                    <div className='text-2xl font-bold'>{data.totalJobs}</div>
                    <p className='text-xs text-gray-500'>Active {data.activeJobs} / Expired {data.expiredJobs}</p>
                  </div>
                  <div className='p-4 bg-white border rounded-md'>
                    <div className='text-sm text-gray-600'>Applications</div>
                    <div className='text-2xl font-bold'>{data.totalApplications}</div>
                  </div>
                  <div className='p-4 bg-white border rounded-md'>
                    <div className='text-sm text-gray-600'>Interviews & Offers</div>
                    <div className='text-2xl font-bold'>{data.totalInterviews}</div>
                    <p className='text-xs text-gray-500'>Offers: {data.totalOffers}</p>
                  </div>
                </div>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mt-8'>
                  <div className='bg-white border rounded-md p-4 h-80'>
                    <h4 className='mb-3 font-semibold text-sm text-gray-600'>Applications Trend</h4>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Line type="monotone" dataKey="count" stroke="#7209b7" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className='bg-white border rounded-md p-4 h-80'>
                    <h4 className='mb-3 font-semibold text-sm text-gray-600'>Jobs by Type</h4>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={jobTypeData} dataKey="count" nameKey="_id" outerRadius={110} label>
                          {jobTypeData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className='grid grid-cols-3 gap-4'>
                  <div className='p-4 bg-white border rounded-md'>
                    <div className='text-sm text-gray-600'>Total Jobs</div>
                    <div className='text-2xl font-bold'>{data.totalJobs}</div>
                  </div>
                  <div className='p-4 bg-white border rounded-md'>
                    <div className='text-sm text-gray-600'>Total Applications</div>
                    <div className='text-2xl font-bold'>{data.totalApplications}</div>
                  </div>
                  <div className='p-4 bg-white border rounded-md'>
                    <div className='text-sm text-gray-600'>By Status</div>
                    <div className='mt-2 space-y-1 text-sm'>
                      <div>Pending: {data.byStatus.pending}</div>
                      <div>Accepted: {data.byStatus.accepted}</div>
                      <div>Rejected: {data.byStatus.rejected}</div>
                    </div>
                  </div>
                </div>
                <div className='mt-6 p-4 bg-white border rounded-md h-80'>
                  <div className='text-sm text-gray-600 mb-2'>Applications per day</div>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={perDayData}>
                      <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" stroke="#7209b7" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Analytics





