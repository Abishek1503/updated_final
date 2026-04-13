'use client';
import { useState, useEffect } from 'react';

export default function PendingInstitutions() {
  const [institutions, setInstitutions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processing, setProcessing] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedInstitution, setSelectedInstitution] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchPendingInstitutions();
  }, []);

  const fetchPendingInstitutions = async () => {
    try {
      console.log('📋 Fetching pending institutions...');
      const response = await fetch('http://localhost:3001/api/admin/pending', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Server response:', response.status, errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const data = await response.json();
      console.log('✅ Received data:', data);
      setInstitutions(data.institutions || []);
    } catch (error) {
      console.error('❌ Failed to fetch pending:', error);
      alert(`Failed to load pending institutions: ${error.message}\n\nIs the backend server running on port 3001?`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (wallet) => {
    if (!wallet) return;

    const confirmed = window.confirm(
      'Are you sure you want to approve this institution?\n\n' +
      'This will allow them to issue certificates on the blockchain.'
    );
    
    if (!confirmed) return;

    try {
      setProcessing(wallet);
      console.log('✅ Approving:', wallet);

      const response = await fetch('http://localhost:3001/api/admin/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ wallet }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Server error ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        alert('✅ Institution approved successfully!\n\nThey can now issue certificates.');
        setInstitutions(prev => prev.filter(i => i.wallet !== wallet));
      } else {
        alert('❌ Approval failed: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('❌ Approval failed:', error);
      alert('❌ Failed to approve institution:\n\n' + error.message);
    } finally {
      setProcessing('');
    }
  };

  const handleReject = async () => {
    if (!selectedInstitution) return;

    try {
      setProcessing(selectedInstitution.wallet);
      console.log('❌ Rejecting:', selectedInstitution.wallet);

      const response = await fetch('http://localhost:3001/api/admin/reject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ 
          wallet: selectedInstitution.wallet,
          reason: rejectionReason || 'No reason provided'
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Server error ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        alert('❌ Institution rejected successfully.');
        setInstitutions(prev => prev.filter(i => i.wallet !== selectedInstitution.wallet));
        setShowRejectModal(false);
        setSelectedInstitution(null);
        setRejectionReason('');
      } else {
        alert('❌ Rejection failed: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('❌ Rejection failed:', error);
      alert('❌ Failed to reject institution:\n\n' + error.message);
    } finally {
      setProcessing('');
    }
  };

  const openRejectModal = (institution) => {
    setSelectedInstitution(institution);
    setShowRejectModal(true);
    setRejectionReason('');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading pending institutions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Pending Institutions</h1>
          <p className="text-gray-600 mt-2">Review and approve or reject institution applications</p>
        </div>

        {institutions.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No pending applications</h3>
            <p className="text-gray-600">All applications have been processed.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">
                {institutions.length} Pending Application{institutions.length !== 1 ? 's' : ''}
              </h2>
            </div>
            <div className="divide-y divide-gray-200">
              {institutions.map((inst) => (
                <div key={inst.wallet} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{inst.name}</h3>
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div><span className="font-medium">Institution ID:</span> {inst.institutionId}</div>
                        <div><span className="font-medium">Email:</span> {inst.email}</div>
                        <div className="md:col-span-2">
                          <span className="font-medium">Wallet:</span>{' '}
                          <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                            {inst.wallet}
                          </span>
                        </div>
                        {inst.address && (
                          <div className="md:col-span-2">
                            <span className="font-medium">Address:</span>
                            <p className="mt-1">{inst.address}</p>
                          </div>
                        )}
                        {inst.website && (
                          <div className="md:col-span-2">
                            <span className="font-medium">Website:</span>{' '}
                            <a href={inst.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                              {inst.website}
                            </a>
                          </div>
                        )}
                        <div className="md:col-span-2">
                          <span className="font-medium">Applied:</span> {new Date(inst.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="ml-6 flex flex-col gap-3">
                      <button
                        onClick={() => handleApprove(inst.wallet)}
                        disabled={processing === inst.wallet}
                        className={`px-6 py-3 rounded-lg font-medium transition-all min-w-[120px] ${
                          processing === inst.wallet
                            ? 'bg-gray-400 text-white cursor-not-allowed'
                            : 'bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg'
                        }`}
                      >
                        {processing === inst.wallet ? 'Processing...' : '✓ Approve'}
                      </button>
                      <button
                        onClick={() => openRejectModal(inst)}
                        disabled={processing === inst.wallet}
                        className={`px-6 py-3 rounded-lg font-medium transition-all min-w-[120px] ${
                          processing === inst.wallet
                            ? 'bg-gray-400 text-white cursor-not-allowed'
                            : 'bg-red-600 hover:bg-red-700 text-white shadow-md hover:shadow-lg'
                        }`}
                      >
                        ✕ Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Reject Institution</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to reject <strong>{selectedInstitution?.name}</strong>?
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for rejection (optional)
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter reason for rejection..."
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleReject}
                disabled={processing}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {processing ? 'Rejecting...' : 'Confirm Rejection'}
              </button>
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setSelectedInstitution(null);
                  setRejectionReason('');
                }}
                disabled={processing}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}