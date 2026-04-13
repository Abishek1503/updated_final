'use client';
import { useState } from 'react';
import { ethers } from 'ethers';
import WalletConnect from '../../components/WalletConnect'; // CHANGED PATH



export default function AdminLogin() {
  const [walletAddress, setWalletAddress] = useState('');
  const [signer, setSigner] = useState(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = (address, signerInstance) => {
    setWalletAddress(address);
    setSigner(signerInstance);
    setError('');
  };

  const handleDisconnect = () => {
    setWalletAddress('');
    setSigner(null);
    setError('');
  };

  const handleAdminLogin = async () => {
    if (!walletAddress || !signer) {
      setError('Please connect your wallet first');
      return;
    }

    setIsLoggingIn(true);
    setError('');

    try {
      // Get nonce from server
      const nonceResponse = await fetch('/api/auth/admin/nonce');
      const { nonce } = await nonceResponse.json();

      // Sign the nonce
      const message = `Admin login nonce: ${nonce}`;
      const signature = await signer.signMessage(message);

      // Verify with server
      const verifyResponse = await fetch('/api/auth/admin/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          wallet: walletAddress,
          signature,
          nonce
        }),
      });

      const data = await verifyResponse.json();

      if (data.success) {
        // Redirect to admin dashboard
        window.location.href = '/admin/dashboard';
      } else {
        setError(data.error || 'Admin login failed');
      }
    } catch (error) {
      console.error('Admin login error:', error);
      setError('Failed to authenticate as admin');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center py-12">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <div className="bg-gradient-to-br from-purple-600 to-pink-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Admin Portal
          </h1>
          <p className="text-gray-600">
            Connect your admin wallet to continue
          </p>
        </div>

        <div className="mb-6">
          <WalletConnect
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
            connectedAddress={walletAddress}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {walletAddress && (
          <button
            onClick={handleAdminLogin}
            disabled={isLoggingIn}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 rounded-lg font-medium transition-all disabled:opacity-50"
          >
            {isLoggingIn ? 'Authenticating...' : 'Login as Admin'}
          </button>
        )}
      </div>
    </div>
  );
}