const express = require('express');
const { ethers } = require('ethers');
const Institution = require('../models/Institution');
const router = express.Router();

// Register institution
router.post('/register', async (req, res) => {
  try {
    const { wallet, institutionId, name, email, address, website, signature } = req.body;

    console.log('📝 Institution registration request received:', { 
      wallet, 
      institutionId, 
      name,
      hasSignature: !!signature 
    });

    if (!wallet || !institutionId || !name || !email || !address || !signature) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify signature
    try {
      const message = `Register institution: ${institutionId}`;
      const recoveredAddress = ethers.verifyMessage(message, signature);
      
      if (recoveredAddress.toLowerCase() !== wallet.toLowerCase()) {
        console.log('❌ Invalid signature');
        return res.status(401).json({ error: 'Invalid signature' });
      }
    } catch (signatureError) {
      console.error('Signature verification error:', signatureError);
      return res.status(401).json({ error: 'Signature verification failed' });
    }

    // Check if already registered
    const existing = Institution.findByWallet(wallet);
    if (existing) {
      console.log('❌ Wallet already registered:', wallet);
      return res.status(400).json({ error: 'Wallet already registered' });
    }

    // Create institution record
    const institution = Institution.create({
      wallet,
      institutionId,
      name,
      email,
      address,
      website: website || '',
      signature
    });

    console.log('✅ Institution registered successfully:', institution.id);

    res.json({ 
      success: true, 
      message: 'Institution registered successfully. Waiting for admin approval.',
      institution 
    });
  } catch (error) {
    console.error('❌ Institution registration error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get institution status
router.get('/status/:wallet', (req, res) => {
  try {
    const { wallet } = req.params;
    console.log('🔍 Checking institution status for wallet:', wallet);
    
    const institution = Institution.findByWallet(wallet);
    
    if (!institution) {
      console.log('❌ Institution not found for wallet:', wallet);
      return res.status(404).json({ error: 'Institution not found' });
    }

    console.log('✅ Institution found:', institution.name, 'Status:', institution.status);
    res.json({ institution });
  } catch (error) {
    console.error('❌ Institution status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;