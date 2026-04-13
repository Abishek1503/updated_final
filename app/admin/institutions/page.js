'use client';
import { useState, useEffect } from 'react';

export default function AllInstitutions() {
  const [institutions, setInstitutions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, approved

  useEffect(() => {
    fetchAllInstitutions();
  }, []);

  const fetchAllInstitutions = async () => {
    try {
      console.log('📋 Fetching all institutions...');
      const response = await fetch('http://localhost:3001/api/admin/institutions', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ All institutions received:', data.institutions?.length);
      
      if (data.institutions) {
        setInstitutions(data.institutions);
      }
    } catch (error) {
      console.error('❌ Failed to fetch institutions:', error);
      alert('Failed to load institutions. Check console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const filteredInstitutions = institutions.filter(inst => {
    if (filter === 'all') return true;
    return inst.status === filter;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading institutions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">All Institutions</h1>
          <p className="text-gray-600 mt-2">View and manage all registered institutions</p>
        </div>

        {/* Filter Buttons */}
        <div className="mb-6 flex space-x-4">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            All ({institutions.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'pending' 
                ? 'bg-yellow-600 text-white' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Pending ({institutions.filter(i => i.status === 'pending').length})
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'approved' 
                ? 'bg-green-600 text-white' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Approved ({institutions.filter(i => i.status === 'approved').length})
          </button>
        </div>

        {filteredInstitutions.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No institutions found</h3>
            <p className="text-gray-600">
              {filter === 'all' 
                ? 'No institutions have been registered yet.' 
                : `No ${filter} institutions found.`}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">
                {filteredInstitutions.length} Institution{filteredInstitutions.length !== 1 ? 's' : ''} 
                {filter !== 'all' && ` (${filter})`}
              </h2>
            </div>
            <div className="divide-y divide-gray-200">
              {filteredInstitutions.map((institution) => (
                <div key={institution.wallet} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-medium text-gray-900">{institution.name}</h3>
                        {getStatusBadge(institution.status)}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Institution ID:</span> {institution.institutionId}
                        </div>
                        <div>
                          <span className="font-medium">Wallet:</span> 
                          <span className="font-mono ml-1 text-xs bg-gray-100 px-2 py-1 rounded">
                            {institution.wallet}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium">Email:</span> {institution.email}
                        </div>
                        <div>
                          <span className="font-medium">Registered:</span> {new Date(institution.createdAt).toLocaleDateString()}
                        </div>
                        <div>
                          <span className="font-medium">Last Updated:</span> {new Date(institution.updatedAt).toLocaleDateString()}
                        </div>
                        {institution.website && (
                          <div>
                            <span className="font-medium">Website:</span>{' '}
                            <a href={institution.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                              {institution.website}
                            </a>
                          </div>
                        )}
                      </div>
                      {institution.address && (
                        <div className="mt-3">
                          <span className="font-medium text-sm text-gray-600">Address:</span>
                          <p className="text-sm text-gray-600 mt-1">{institution.address}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats Summary */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-gray-900">{institutions.length}</div>
            <div className="text-sm text-gray-600">Total Institutions</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {institutions.filter(i => i.status === 'pending').length}
            </div>
            <div className="text-sm text-gray-600">Pending</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {institutions.filter(i => i.status === 'approved').length}
            </div>
            <div className="text-sm text-gray-600">Approved</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {new Set(institutions.map(i => i.institutionId)).size}
            </div>
            <div className="text-sm text-gray-600">Unique IDs</div>
          </div>
        </div>
      </div>
    </div>
  );
}