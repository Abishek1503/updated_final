const express = require('express');
const { ethers } = require('ethers');
const jwt = require('jsonwebtoken');
const Institution = require('../models/Institution');
const router = express.Router();

// Fixed Admin middleware with better error handling
const adminAuth = (req, res, next) => {
  try {
    const token = req.cookies?.admin_session;
    
    console.log('🔐 Admin auth check - Cookie present:', !!token);
    
    if (!token) {
      console.log('❌ No admin session cookie found');
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.role !== 'admin') {
      console.log('❌ User is not admin:', decoded.wallet);
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    req.adminWallet = decoded.wallet;
    console.log('✅ Admin authenticated:', decoded.wallet);
    next();
  } catch (error) {
    console.error('❌ Admin auth error:', error.message);
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Get pending institutions
router.get('/pending', adminAuth, async (req, res) => {
  try {
    console.log('📋 Fetching pending institutions...');
    const pendingInstitutions = Institution.findAllPending();
    
    console.log(`✅ Found ${pendingInstitutions.length} pending institutions`);
    res.json({ institutions: pendingInstitutions });
  } catch (error) {
    console.error('❌ Get pending institutions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Approve institution
router.post('/approve', adminAuth, async (req, res) => {
  try {
    const { wallet } = req.body;

    console.log('✅ Approve request received for wallet:', wallet);

    if (!wallet) {
      return res.status(400).json({ error: 'Wallet address required' });
    }

    // Update database status first
    const institution = Institution.updateStatus(wallet, 'approved');
    if (!institution) {
      console.log('❌ Institution not found in database:', wallet);
      return res.status(404).json({ error: 'Institution not found' });
    }

    console.log('✅ Database updated for institution:', institution.name);

    try {
      // Call smart contract to approve institution
      const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);
      const adminWallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
      
      const contractABI = [
        "function approveInstitution(address _institutionWallet) external",
        "function isApprovedInstitution(address _wallet) external view returns (bool)"
      ];
      
      const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, contractABI, adminWallet);
      
      console.log('📝 Calling smart contract to approve institution...');
      const tx = await contract.approveInstitution(wallet, { gasLimit: 100000 });
      console.log('⏳ Transaction sent, waiting for confirmation...');
      await tx.wait();
      console.log('✅ Smart contract transaction confirmed');

      res.json({ 
        success: true, 
        message: 'Institution approved successfully',
        transactionHash: tx.hash 
      });
    } catch (blockchainError) {
      console.error('❌ Blockchain error:', blockchainError);
      // Even if blockchain fails, we still mark as approved in database
      res.json({ 
        success: true, 
        message: 'Institution approved in database (blockchain transaction may have failed)',
        error: blockchainError.message 
      });
    }
  } catch (error) {
    console.error('❌ Approve institution error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Reject institution - NEW
router.post('/reject', adminAuth, async (req, res) => {
  try {
    const { wallet, reason } = req.body;

    console.log('❌ Reject request received for wallet:', wallet);

    if (!wallet) {
      return res.status(400).json({ error: 'Wallet address required' });
    }

    // Update database status to rejected
    const institution = Institution.updateStatus(wallet, 'rejected', reason);
    if (!institution) {
      console.log('❌ Institution not found in database:', wallet);
      return res.status(404).json({ error: 'Institution not found' });
    }

    console.log('✅ Institution rejected:', institution.name);

    res.json({ 
      success: true, 
      message: 'Institution rejected successfully'
    });
  } catch (error) {
    console.error('❌ Reject institution error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all institutions
router.get('/institutions', adminAuth, async (req, res) => {
  try {
    console.log('📋 Fetching all institutions...');
    const institutions = Institution.findAll();
    
    console.log(`✅ Found ${institutions.length} total institutions`);
    res.json({ institutions });
  } catch (error) {
    console.error('❌ Get institutions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;