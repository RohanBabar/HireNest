import React from 'react';
import AdminNavbar from './AdminNavbar';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const quickLinks = [
    { label: 'HR Approvals', description: 'Review and approve recruiter accounts', href: '/admin/hr-approvals' },
    { label: 'Analytics', description: 'View hiring metrics and KPIs', href: '/admin/analytics' }
  ];

  return (
    <div className='min-h-screen bg-gray-50'>
      <AdminNavbar />
      <div className='max-w-6xl mx-auto py-10 px-4'>
        <div className='mb-8'>
          <h2 className='text-2xl font-semibold text-gray-900'>Admin Dashboard</h2>
          <p className='text-sm text-gray-500 mt-1'>Monitor platform health and manage approvals.</p>
        </div>
        <div className='grid md:grid-cols-2 gap-4'>
          {quickLinks.map(link => (
            <Link key={link.href} to={link.href}>
              <div className='bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition'>
                <p className='text-lg font-semibold text-gray-900'>{link.label}</p>
                <p className='text-sm text-gray-500 mt-1'>{link.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;


