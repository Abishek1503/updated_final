const express = require('express');
const jwt = require('jsonwebtoken');
const { ethers } = require('ethers');
const router = express.Router();

// Generate nonce for admin login
router.get('/admin/nonce', (req, res) => {
  const nonce = Math.floor(Math.random() * 1000000).toString();
  console.log('🔢 Generated nonce for admin login:', nonce);
  res.json({ nonce });
});

// Verify admin signature and issue JWT
router.post('/admin/verify', async (req, res) => {
  try {
    const { signature, nonce, wallet } = req.body;

    console.log('🔐 Admin verification request for wallet:', wallet);

    if (!signature || !nonce || !wallet) {
      console.log('❌ Missing required fields for admin verification');
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify the signature
    const message = `Admin login nonce: ${nonce}`;
    const recoveredAddress = ethers.verifyMessage(message, signature);

    if (recoveredAddress.toLowerCase() !== wallet.toLowerCase()) {
      console.log('❌ Signature verification failed');
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // Check if wallet is admin
    const adminWallet = process.env.ADMIN_WALLET?.toLowerCase();
    if (wallet.toLowerCase() !== adminWallet) {
      console.log('❌ Wallet not authorized as admin:', wallet);
      console.log('   Expected admin wallet:', adminWallet);
      return res.status(403).json({ error: 'Not authorized as admin' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { wallet, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    // Set httpOnly cookie
    res.cookie('admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    console.log('✅ Admin login successful for wallet:', wallet);
    res.json({ success: true, message: 'Admin login successful' });
  } catch (error) {
    console.error('❌ Admin verification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Check admin auth status
router.get('/admin/me', (req, res) => {
  const token = req.cookies?.admin_session;
  
  if (!token) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ wallet: decoded.wallet, role: decoded.role });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// Admin logout
router.post('/admin/logout', (req, res) => {
  res.clearCookie('admin_session');
  console.log('✅ Admin logged out');
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;