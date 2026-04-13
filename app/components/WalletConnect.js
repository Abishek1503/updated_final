'use client';
import { useState } from 'react';
import { ethers } from 'ethers';

export default function WalletConnect({ onConnect, onDisconnect, connectedAddress }) {
  const [isConnecting, setIsConnecting] = useState(false);

  const connectWallet = async () => {
    try {
      setIsConnecting(true);
      
      if (!window.ethereum) {
        alert('Please install MetaMask to continue!');
        return;
      }

      // Always request fresh connection - MetaMask will show account selection
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      
      if (accounts.length === 0) {
        alert('No account selected. Please choose an account in MetaMask.');
        return;
      }

      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      onConnect(address, signer);
    } catch (error) {
      console.error('Wallet connection error:', error);
      
      // Handle user rejection gracefully
      if (error.code === 4001 || error.code === 'ACTION_REJECTED') {
        alert('Connection cancelled. Please connect your wallet to proceed.');
      } else if (error.message?.includes('user rejected')) {
        alert('Connection was rejected. Please try again.');
      } else {
        alert('Failed to connect wallet. Please try again.');
      }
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
          <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
            {connectedAddress.slice(0, 6)}...{connectedAddress.slice(-4)}
          </div>
          <button
            onClick={disconnectWallet}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={connectWallet}
          disabled={isConnecting}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center"
        >
          {isConnecting ? (
            <>
              <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
              Connecting...
            </>
          ) : (
            'Connect Wallet'
          )}
        </button>
      )}
    </div>
  );
}