'use client';
import { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    total: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/admin/institutions', {
        credentials: 'include'
      });
      const data = await response.json();
      
      if (data.institutions) {
        const pending = data.institutions.filter(inst => inst.status === 'pending').length;
        const approved = data.institutions.filter(inst => inst.status === 'approved').length;
        
        setStats({
          pending,
          approved,
          total: data.institutions.length
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center justify-center mb-4 px-4 py-2 bg-white rounded-full border border-gray-200 shadow-sm">
            <svg className="w-4 h-4 text-emerald-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 11c1.105 0 2-.895 2-2V7a2 2 0 10-4 0v2c0 1.105.895 2 2 2zm6 0h-1V7a5 5 0 10-10 0v4H6a2 2 0 00-2 2v6a2 2 0 002 2h12a2 2 0 002-2v-6a2 2 0 00-2-2z" />
            </svg>
            <span className="text-sm text-gray-600">Administrator Access</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 text-lg">
            Manage and oversee institution registrations for the certificate verification system
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200 p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="bg-gradient-to-br from-yellow-100 to-amber-100 p-3 rounded-xl">
                <svg className="w-6 h-6 text-yellow-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Pending Approval</p>
                <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
                {stats.pending > 0 && (
                  <p className="text-xs text-yellow-600 mt-1">Requires your review</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200 p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-3 rounded-xl">
                <svg className="w-6 h-6 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Approved Institutions</p>
                <p className="text-3xl font-bold text-gray-900">{stats.approved}</p>
                <p className="text-xs text-green-600 mt-1">Active on platform</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200 p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="bg-gradient-to-br from-purple-100 to-indigo-100 p-3 rounded-xl">
                <svg className="w-6 h-6 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Registered</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-xs text-gray-500 mt-1">All-time registrations</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200">
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-emerald-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
            </div>
            <p className="text-sm text-gray-500 mt-1">Manage institution applications and registrations</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <a
                href="/admin/pending"
                className="group flex items-center p-5 border-2 border-gray-200 rounded-xl hover:border-yellow-400 hover:bg-gradient-to-r hover:from-yellow-50 hover:to-amber-50 transition-all duration-200"
              >
                <div className="bg-gradient-to-br from-yellow-100 to-amber-100 p-3 rounded-xl group-hover:scale-105 transition-transform">
                  <svg className="w-6 h-6 text-yellow-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="font-semibold text-gray-900 group-hover:text-yellow-700 transition-colors">
                    Review Pending Applications
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {stats.pending > 0 
                      ? `${stats.pending} institution${stats.pending > 1 ? 's' : ''} waiting for approval`
                      : 'No pending applications to review'}
                  </p>
                </div>
                {stats.pending > 0 && (
                  <span className="ml-auto bg-yellow-100 text-yellow-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                    {stats.pending} pending
                  </span>
                )}
              </a>

              <a
                href="/admin/institutions"
                className="group flex items-center p-5 border-2 border-gray-200 rounded-xl hover:border-emerald-400 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 transition-all duration-200"
              >
                <div className="bg-gradient-to-br from-emerald-100 to-teal-100 p-3 rounded-xl group-hover:scale-105 transition-transform">
                  <svg className="w-6 h-6 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors">
                    View All Institutions
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {stats.total > 0 
                      ? `Manage ${stats.total} registered institution${stats.total > 1 ? 's' : ''}`
                      : 'No institutions registered yet'}
                  </p>
                </div>
                {stats.total > 0 && (
                  <span className="ml-auto bg-gray-100 text-gray-600 text-xs font-semibold px-2.5 py-1 rounded-full">
                    {stats.total} total
                  </span>
                )}
              </a>
            </div>
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="mt-8 bg-white rounded-xl shadow-md border border-gray-200">
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-emerald-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="text-lg font-semibold text-gray-900">System Status</h2>
            </div>
            <p className="text-sm text-gray-500 mt-1">Blockchain and verification system health</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <div>
                  <p className="text-xs text-gray-500">Blockchain Network</p>
                  <p className="text-sm font-medium text-gray-800">Ethereum · Active</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <div>
                  <p className="text-xs text-gray-500">IPFS Gateway</p>
                  <p className="text-sm font-medium text-gray-800">Decentralized Storage · Online</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <div>
                  <p className="text-xs text-gray-500">OCR Service</p>
                  <p className="text-sm font-medium text-gray-800">Tesseract.js · Ready</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Info Note */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center px-4 py-2 bg-gray-100 rounded-full">
            <svg className="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-gray-600">
              All actions are logged and verified on the blockchain
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}