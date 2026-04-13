'use client';
import { useState } from 'react';
import { ethers } from 'ethers';

// WalletConnect component embedded directly
function WalletConnect({ onConnect, onDisconnect, connectedAddress }) {
  const [isConnecting, setIsConnecting] = useState(false);

  const connectWallet = async () => {
    try {
      setIsConnecting(true);
      
      if (!window.ethereum) {
        alert('Please install MetaMask to use this application');
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      onConnect(address, signer);
    } catch (error) {
      console.error('Wallet connection error:', error);
      alert('Failed to connect wallet. Please make sure MetaMask is unlocked.');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    onDisconnect();
  };

  return (
    <div className="flex items-center gap-4">
      {connectedAddress ? (
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 px-4 py-2 rounded-full text-sm font-mono font-medium border border-emerald-200">
            {connectedAddress.slice(0, 6)}...{connectedAddress.slice(-4)}
          </div>
          <button
            onClick={disconnectWallet}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={connectWallet}
          disabled={isConnecting}
          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-6 py-2.5 rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50"
        >
          {isConnecting ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Connecting...
            </span>
          ) : (
            'Connect MetaMask Wallet'
          )}
        </button>
      )}
    </div>
  );
}

// Main InstitutionLogin Component
export default function InstitutionLogin() {
  const [walletAddress, setWalletAddress] = useState('');
  const [signer, setSigner] = useState(null);
  const [formData, setFormData] = useState({
    institutionId: '',
    name: '',
    email: '',
    address: '',
    website: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [institutionData, setInstitutionData] = useState(null);

  const handleConnect = (address, signerInstance) => {
    setWalletAddress(address);
    setSigner(signerInstance);
    checkInstitutionStatus(address);
  };

  const handleDisconnect = () => {
    setWalletAddress('');
    setSigner(null);
    setStatus('');
    setInstitutionData(null);
  };

  const checkInstitutionStatus = async (address) => {
    try {
      const response = await fetch(`http://localhost:3001/api/institution/status/${address}`);
      const data = await response.json();
      
      if (data.institution) {
        setInstitutionData(data.institution);
        
        if (data.institution.status === 'approved') {
          setStatus('approved');
          setTimeout(() => {
            window.location.href = '/institution/upload';
          }, 2000);
        } else if (data.institution.status === 'pending') {
          setStatus('pending');
        } else if (data.institution.status === 'rejected') {
          setStatus('rejected');
        }
      }
    } catch (error) {
      console.error('Status check error:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!walletAddress || !signer) {
      alert('Please connect your wallet first');
      return;
    }

    setIsLoading(true);

    try {
      const message = `Register institution: ${formData.institutionId}`;
      const signature = await signer.signMessage(message);

      const response = await fetch('http://localhost:3001/api/institution/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          wallet: walletAddress,
          signature,
          ...formData
        }),
      });

      const data = await response.json();

      if (data.success) {
        setStatus('pending');
        setInstitutionData(data.institution);
        alert('✅ Registration submitted successfully!\n\nYour application is pending admin approval. You will be notified once verified.');
      } else {
        alert('❌ Registration failed: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('❌ Registration failed: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 py-12">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4 px-4 py-2 bg-gray-100 rounded-full border border-gray-200">
            <svg className="w-4 h-4 text-gray-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span className="text-sm text-gray-600">Institution Onboarding</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Institution Registration
          </h1>
          <p className="text-gray-600">
            Register your institution to start issuing blockchain-verified certificates
          </p>
        </div>

        <div className="mb-8">
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 mb-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-700">Step 1: Wallet Connection</h3>
              {walletAddress && (
                <span className="text-xs text-emerald-600 font-medium">✓ Connected</span>
              )}
            </div>
            <WalletConnect
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              connectedAddress={walletAddress}
            />
            <p className="text-xs text-gray-500 mt-3">
              Connect your MetaMask wallet to verify your institution's identity on the blockchain
            </p>
          </div>

          {walletAddress && !status && (
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-4">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-blue-800">
                  Wallet connected: <span className="font-mono font-medium">{walletAddress.slice(0, 8)}...{walletAddress.slice(-6)}</span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Approved Status */}
        {status === 'approved' && (
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 mb-6">
            <div className="flex items-center mb-4">
              <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-full p-2 mr-3 shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-green-800">Registration Approved!</h3>
                <p className="text-green-700 text-sm">Your institution has been verified by the administrator</p>
              </div>
            </div>
            <p className="text-green-700 font-medium mb-2">
              You can now start issuing blockchain-verified certificates.
            </p>
            <div className="bg-white rounded-lg p-3 border border-green-200">
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <p className="text-green-600 text-sm font-medium">
                  Redirecting to certificate upload portal...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Pending Status */}
        {status === 'pending' && (
          <div className="bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-200 rounded-xl p-6 mb-6">
            <div className="flex items-center mb-4">
              <div className="bg-gradient-to-br from-yellow-500 to-amber-500 rounded-full p-2 mr-3 shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-yellow-800">Pending Approval</h3>
                <p className="text-yellow-700 text-sm">Your application is under review</p>
              </div>
            </div>
            <p className="text-yellow-700 font-medium mb-3">
              Your registration has been submitted and is awaiting admin approval.
            </p>
            {institutionData && (
              <div className="bg-white rounded-lg p-4 border border-yellow-200 space-y-2">
                <p className="text-sm text-gray-700">
                  <strong className="text-gray-800">Institution:</strong> {institutionData.name}
                </p>
                <p className="text-sm text-gray-700">
                  <strong className="text-gray-800">Institution ID:</strong> <span className="font-mono">{institutionData.institutionId}</span>
                </p>
                <p className="text-sm text-gray-700">
                  <strong className="text-gray-800">Applied on:</strong> {new Date(institutionData.createdAt).toLocaleString()}
                </p>
                <div className="mt-3 pt-3 border-t border-yellow-200">
                  <p className="text-xs text-gray-500 flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    Approval typically takes 24-48 hours
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Rejected Status */}
        {status === 'rejected' && (
          <div className="bg-gradient-to-br from-red-50 to-rose-50 border-2 border-red-200 rounded-xl p-6 mb-6">
            <div className="flex items-center mb-4">
              <div className="bg-gradient-to-br from-red-500 to-rose-500 rounded-full p-2 mr-3 shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-red-800">Application Not Approved</h3>
                <p className="text-red-700 text-sm">Your registration was declined</p>
              </div>
            </div>
            {institutionData?.rejectionReason && (
              <div className="bg-white rounded-lg p-4 mb-4 border border-red-200">
                <p className="text-sm font-medium text-gray-700 mb-1">Reason for rejection:</p>
                <p className="text-red-700">{institutionData.rejectionReason}</p>
              </div>
            )}
            <p className="text-red-700 text-sm mb-4">
              Please review the feedback above and reapply with the correct information.
            </p>
            <button
              onClick={() => {
                setStatus('');
                setInstitutionData(null);
                setFormData({
                  institutionId: '',
                  name: '',
                  email: '',
                  address: '',
                  website: ''
                });
              }}
              className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white py-2.5 rounded-lg font-medium transition-all duration-200 shadow-md"
            >
              Start New Application
            </button>
          </div>
        )}

        {/* Registration Form */}
        {walletAddress && !status && (
          <>
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Step 2: Institution Details</h3>
              <p className="text-xs text-gray-500">Provide your institution's official information</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Institution ID *
                </label>
                <input
                  type="text"
                  name="institutionId"
                  value={formData.institutionId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                  placeholder="e.g., UNI_001"
                />
                <p className="text-xs text-gray-500 mt-1">Unique identifier for your institution</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Institution Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                  placeholder="e.g., University of Technology"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Official Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                  placeholder="contact@institution.edu"
                />
                <p className="text-xs text-gray-500 mt-1">Must be a valid institutional email address</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Physical Address *
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  rows="3"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                  placeholder="Full institution address including city, state, country"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Website (Optional)
                </label>
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                  placeholder="https://institution.edu"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 mt-6"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting Registration...
                  </span>
                ) : (
                  'Submit Registration for Review'
                )}
              </button>
            </form>
          </>
        )}

        {/* Info note for non-connected state */}
        {!walletAddress && !status && (
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 mt-4">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-gray-500 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="text-sm text-gray-700 font-medium mb-1">How it works:</p>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li>• Connect your MetaMask wallet to begin</li>
                  <li>• Submit your institution details for verification</li>
                  <li>• Admin reviews and approves your registration</li>
                  <li>• Start issuing blockchain-verified certificates</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}