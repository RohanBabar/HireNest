import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { USER_API_END_POINT } from '@/utils/constant';
import { useSelector } from 'react-redux';
import { Button } from './ui/button';
import { Link } from 'react-router-dom';

const RecommendedJobs = () => {
  const { user } = useSelector(store => store.auth);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    const load = async () => {
      if (user?.role !== 'student') return;
      try {
        const res = await axios.get(`${USER_API_END_POINT}/recommendations`, { withCredentials: true });
        if (res.data.success) {
          setRecommendations(res.data.recommendations || []);
        }
      } catch (error) {
        console.log(error);
      }
    };
    load();
  }, [user?.role]);

  if (user?.role !== 'student' || recommendations.length === 0) {
    return null;
  }

  return (
    <div className='max-w-7xl mx-auto my-8'>
      <h2 className='text-2xl font-semibold mb-4'>Recommended for you</h2>
      <div className='grid md:grid-cols-2 gap-4'>
        {recommendations.map(item => (
          <div key={item.job._id} className='border rounded-lg p-4 bg-white flex justify-between items-center'>
            <div>
              <p className='font-semibold'>{item.job.title}</p>
              <p className='text-sm text-gray-600'>{item.job.company?.name} • {item.job.location}</p>
              <p className='text-xs text-gray-500 mt-1'>Matched skills: {item.score}</p>
            </div>
            <Button asChild variant='outline'>
              <Link to={`/description/${item.job._id}`}>View</Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecommendedJobs;


