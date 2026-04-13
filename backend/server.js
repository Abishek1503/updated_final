const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const PinataSDK = require('@pinata/sdk');
const { ethers } = require('ethers');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
require('dotenv').config();

console.log('Starting server...');

// Global error handler for uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ UNCAUGHT EXCEPTION:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ UNHANDLED REJECTION at:', promise, 'reason:', reason);
  process.exit(1);
});

try {
  const app = express();
  
  // Configure multer with error handling
  const upload = multer({ 
    dest: 'uploads/',
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit
    }
  });
  
  // Enhanced CORS configuration
  app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
  }));

  // Handle preflight requests
  app.options('*', cors());
  
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // Test environment variables
  console.log('🔧 Environment check:');
  console.log('   PINATA_API_KEY:', process.env.PINATA_API_KEY ? '✅ Set' : '❌ Missing');
  console.log('   CONTRACT_ADDRESS:', process.env.CONTRACT_ADDRESS ? '✅ Set' : '❌ Missing');
  console.log('   ADMIN_WALLET:', process.env.ADMIN_WALLET ? '✅ Set' : '❌ Missing');
  console.log('   JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Missing');

  // Initialize services with error handling
  let pinata, provider, wallet, contract;
  
  try {
    pinata = new PinataSDK(process.env.PINATA_API_KEY, process.env.PINATA_SECRET_API_KEY);
    provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);
    wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    
    const contractABI = [
      "function approveInstitution(address _institutionWallet) external",
      "function isApprovedInstitution(address _wallet) external view returns (bool)",
      "function registerInstitution(string memory _institutionId, string memory _name) external",
      "function getInstitution(address _wallet) external view returns (string memory institutionId, string memory name, bool isApproved, uint256 registrationDate)",
      "function issueCertificate(string memory _id, string memory _ipfsHash) external",
      "function verifyCertificate(string memory _id) external view returns (string memory ipfsHash, address issuer, bool isValid, uint256 issueDate)",
      "function authorizedIssuers(address) external view returns (bool)",
      "function authorizeIssuer(address _issuer) external"
    ];
    
    contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, contractABI, wallet);
    console.log('✅ Blockchain services initialized');
  } catch (blockchainError) {
    console.error('❌ Blockchain initialization failed:', blockchainError.message);
    // Continue without blockchain for testing
  }

  const DB_PATH = path.join(__dirname, 'db.json');

  function loadDB() {
    try {
      if (fs.existsSync(DB_PATH)) {
        return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
      }
      return {};
    } catch (error) {
      console.error('❌ Error loading DB:', error);
      return {};
    }
  }

  function saveDB(db) {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
      return true;
    } catch (error) {
      console.error('❌ Error saving DB:', error);
      return false;
    }
  }

  // Import routes with error handling
  try {
    app.use('/api/auth', require('./routes/auth'));
    app.use('/api/institution', require('./routes/institution'));
    app.use('/api/admin', require('./routes/admin'));
    console.log('✅ Routes loaded successfully');
  } catch (routeError) {
    console.error('❌ Route loading failed:', routeError);
  }

  // Health check with detailed info
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'OK',
      message: 'Backend running normally',
      timestamp: new Date().toISOString(),
      services: {
        blockchain: !!contract,
        pinata: !!pinata,
        database: true
      }
    });
  });

  // VERIFY CERTIFICATE ROUTE - ADDED
  app.post('/api/verify-certificate', async (req, res) => {
    try {
      const { certificateId } = req.body;
      
      console.log('🔍 Verification request for:', certificateId);
      
      if (!certificateId) {
        return res.status(400).json({ error: 'Certificate ID required' });
      }

      // Check local database
      const db = loadDB();
      const normalizedId = certificateId.replace(/[^a-zA-Z0-9]/g, '_');
      const entry = db[normalizedId];

      if (!entry) {
        console.log('❌ Certificate not found in database:', certificateId);
        return res.json({ 
          valid: false, 
          certificateId, 
          error: 'Certificate not found' 
        });
      }

      console.log('✅ Certificate found in database:', entry.ipfsHash);
      
      res.json({
        valid: true,
        certificateId,
        issuer: entry.issuer || 'Database',
        issueDate: new Date(Number(entry.issueDate)).toLocaleString(),
        ipfsHash: entry.ipfsHash,
        message: 'Certificate verified successfully'
      });

    } catch (error) {
      console.error('❌ Verification error:', error);
      res.status(500).json({ 
        error: 'Verification failed', 
        details: error.message 
      });
    }
  });

  // DOWNLOAD CERTIFICATE ROUTE - ADDED
  app.get('/api/download-certificate', async (req, res) => {
    try {
      const { certificateId, download } = req.query;
      
      console.log('📥 Download request for:', certificateId);
      
      if (!certificateId) {
        return res.status(400).json({ error: 'Certificate ID required' });
      }

      const db = loadDB();
      const normalizedId = certificateId.replace(/[^a-zA-Z0-9]/g, '_');
      const entry = db[normalizedId];

      if (!entry || !entry.filePath) {
        return res.status(404).json({ error: 'Certificate file not found' });
      }

      const filePath = entry.filePath;
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ 
          error: 'Certificate file not available on server' 
        });
      }

      console.log('✅ Serving file from:', filePath);
      
      if (download === 'true') {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="certificate_${certificateId}.pdf"`);
      } else {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="certificate_${certificateId}.pdf"`);
      }
      
      res.sendFile(path.resolve(filePath));
      
    } catch (error) {
      console.error('❌ Download error:', error.message);
      res.status(500).json({ 
        error: 'Failed to download certificate', 
        details: error.message 
      });
    }
  });

  // VIEW CERTIFICATE ROUTE - ADDED
  app.get('/api/view-certificate', async (req, res) => {
    try {
      const { certificateId } = req.query;
      
      console.log('👀 View request for:', certificateId);
      
      if (!certificateId) {
        return res.status(400).json({ error: 'Certificate ID required' });
      }

      const db = loadDB();
      const normalizedId = certificateId.replace(/[^a-zA-Z0-9]/g, '_');
      const entry = db[normalizedId];

      if (!entry || !entry.filePath) {
        return res.status(404).json({ error: 'Certificate file not found' });
      }

      const filePath = entry.filePath;
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ 
          error: 'Certificate file not available on server' 
        });
      }

      console.log('✅ Viewing file from:', filePath);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="certificate_${certificateId}.pdf"`);
      res.sendFile(path.resolve(filePath));
      
    } catch (error) {
      console.error('❌ View error:', error.message);
      res.status(500).json({ 
        error: 'Failed to view certificate', 
        details: error.message 
      });
    }
  });

  // Enhanced upload certificate with better error handling
  app.post('/api/upload-certificate', upload.single('file'), async (req, res) => {
    console.log('=== UPLOAD STARTED ===');
    
    try {
      const { certificateId } = req.body;
      const file = req.file;

      if (!file || !certificateId) {
        if (file) {
          try { fs.unlinkSync(file.path); } catch (e) {}
        }
        return res.status(400).json({ error: 'File and Certificate ID required' });
      }

      // Validate file type
      if (file.mimetype !== 'application/pdf') {
        try { fs.unlinkSync(file.path); } catch (e) {}
        return res.status(400).json({ error: 'Only PDF files are supported' });
      }

      const normalizedId = certificateId.replace(/[^a-zA-Z0-9]/g, '_');
      const db = loadDB();

      // Check duplicate ID
      if (db[normalizedId]) {
        try { fs.unlinkSync(file.path); } catch (e) {}
        return res.status(400).json({ error: 'Certificate ID already exists' });
      }

      // Upload to IPFS
      console.log('📤 Uploading to IPFS...');
      let ipfsHash;
      try {
        const ipfsResult = await pinata.pinFileToIPFS(fs.createReadStream(file.path), {
          pinataMetadata: { name: `${normalizedId}.pdf` },
        });
        ipfsHash = ipfsResult.IpfsHash;
        console.log('✅ IPFS Upload successful, hash:', ipfsHash);
      } catch (ipfsError) {
        console.error('❌ IPFS upload failed:', ipfsError);
        try { fs.unlinkSync(file.path); } catch (e) {}
        return res.status(500).json({ error: 'IPFS upload failed: ' + ipfsError.message });
      }

      // Save file locally
      const filePath = path.join('uploads', `${ipfsHash}.pdf`);
      try {
        fs.renameSync(file.path, filePath);
        if (!fs.existsSync(filePath)) {
          throw new Error('File move failed');
        }
        console.log('✅ File saved locally:', filePath);
      } catch (fileError) {
        console.error('❌ File save failed:', fileError);
        return res.status(500).json({ error: 'Failed to save file: ' + fileError.message });
      }

      // Save to database
      try {
        const fileBuffer = fs.readFileSync(filePath);
        const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
        
        db[normalizedId] = {
          fileHash,
          ipfsHash,
          issuer: wallet?.address || 'unknown',
          issueDate: Date.now().toString(),
          filePath,
        };
        
        if (saveDB(db)) {
          console.log('✅ Database updated');
        } else {
          console.warn('⚠️ Database save may have failed');
        }
      } catch (dbError) {
        console.error('❌ Database update failed:', dbError);
        // Continue anyway since file is saved
      }

      console.log('=== UPLOAD COMPLETED ===');
      res.json({ 
        success: true, 
        certificateId, 
        ipfsHash, 
        message: 'Certificate issued successfully' 
      });

    } catch (error) {
      console.error('❌ Upload error:', error);
      if (req.file) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
      }
      res.status(500).json({ 
        error: 'Upload failed', 
        details: error.message 
      });
    }
  });

  // Global error handling middleware
  app.use((error, req, res, next) => {
    console.error('❌ Global error handler:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  });

  // 404 handler
  app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  const PORT = process.env.PORT || 3001;
  
  // Ensure uploads directory exists
  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const server = app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`📁 Uploads directory: ${uploadsDir}`);
    console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🔧 CORS enabled for frontend`);
    
    // Log all registered routes for debugging
    console.log('📋 Registered routes:');
    console.log('   POST /api/upload-certificate');
    console.log('   POST /api/verify-certificate');
    console.log('   GET  /api/download-certificate');
    console.log('   GET  /api/view-certificate');
    console.log('   GET  /api/health');
    console.log('   POST /api/auth/admin/verify');
    console.log('   POST /api/institution/register');
    console.log('   GET  /api/institution/status/:wallet');
    console.log('   GET  /api/admin/pending');
    console.log('   POST /api/admin/approve');
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM received, shutting down gracefully');
    server.close(() => {
      console.log('✅ Server closed');
      process.exit(0);
    });
  });

} catch (error) {
  console.error('❌ Server failed to start:', error);
  process.exit(1);
}