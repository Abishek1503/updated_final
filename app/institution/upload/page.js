'use client';
import { useState } from 'react';

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [certificateId, setCertificateId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [message, setMessage] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [extractedOptions, setExtractedOptions] = useState([]);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    
    if (!selectedFile) return;

    if (selectedFile.type !== 'application/pdf') {
      setMessage('Please upload a PDF file only. The system accepts standard PDF documents.');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setMessage('File size exceeds 10MB limit. Please compress or upload a smaller file.');
      return;
    }

    setFile(selectedFile);
    setCertificateId('');
    setExtractedOptions([]);
    setConfidence(0);
    setMessage('Processing document with OCR technology...');

    await extractCertificateIdWithAI(selectedFile);
  };

  const extractCertificateIdWithAI = async (pdfFile) => {
    setIsExtracting(true);
    
    try {
      // Convert PDF to images (first 2 pages for better detection)
      const images = await convertPDFToImages(pdfFile);
      
      if (!images || images.length === 0) {
        throw new Error('Could not process PDF document');
      }

      // Use Tesseract.js for OCR with optimized settings
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng', 1, {
        logger: m => {
          if (m.status === 'recognizing text') {
            setMessage(`Analyzing document content: ${Math.round(m.progress * 100)}%`);
          }
        }
      });

      // Configure Tesseract for better accuracy
      await worker.setParameters({
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789/-:., ',
        tessedit_pageseg_mode: '6',
        preserve_interword_spaces: '1',
      });

      let allText = '';
      
      // Process multiple pages for better detection
      for (let i = 0; i < Math.min(images.length, 2); i++) {
        const { data: { text } } = await worker.recognize(images[i]);
        allText += '\n' + text;
      }
      
      await worker.terminate();

      console.log('OCR Extracted Text:', allText);

      // Advanced AI pattern matching with multiple candidates
      const detectionResults = advancedCertificateIdDetection(allText);
      
      if (detectionResults.length > 0) {
        const topResult = detectionResults[0];
        setCertificateId(topResult.id);
        setConfidence(topResult.confidence);
        setExtractedOptions(detectionResults);
        setMessage(`✓ Certificate ID detected: ${topResult.id} (${topResult.confidence}% confidence)`);
      } else {
        setMessage('Unable to automatically detect certificate ID. Please enter it manually above.');
      }

    } catch (error) {
      console.error('OCR Processing Error:', error);
      setMessage('OCR processing encountered an issue. Please enter the Certificate ID manually.');
    } finally {
      setIsExtracting(false);
    }
  };

  const convertPDFToImages = async (pdfFile) => {
    try {
      const pdfjsLib = await import('pdfjs-dist/webpack');
      
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      const images = [];
      const numPages = Math.min(pdf.numPages, 2); // Process first 2 pages
      
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const scale = 2.5; // Balanced resolution for OCR
        const viewport = page.getViewport({ scale: scale });
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        await page.render({
          canvasContext: context,
          viewport: viewport
        }).promise;
        
        images.push(canvas.toDataURL('image/png'));
      }
      
      return images;
    } catch (error) {
      console.error('PDF conversion error:', error);
      return [URL.createObjectURL(pdfFile)];
    }
  };

  const advancedCertificateIdDetection = (text) => {
    if (!text) return [];

    const cleanText = text.replace(/\s+/g, ' ').trim();
    
    const candidates = [];

    // Comprehensive patterns that capture various certificate formats
    const patterns = [
      // Exact pattern for ECG-2024-014 and similar
      { regex: /\b([A-Z]{2,6}-\d{4}-\d{2,6})\b/g, confidence: 98, name: 'Certificate ID (XXX-YYYY-NNN)' },
      { regex: /\b([A-Z]{2,6}\/\d{4}\/\d{2,6})\b/g, confidence: 97, name: 'Certificate ID (XXX/YYYY/NNN)' },
      
      // Patterns with context keywords
      { regex: /(?:certificate\s*(?:id|no|number|#)[:\s]*)([A-Z0-9\/\-]{4,25})/gi, confidence: 95, name: 'Certificate ID Field' },
      { regex: /(?:cert\s*(?:id|no|number|#)[:\s]*)([A-Z0-9\/\-]{4,25})/gi, confidence: 94, name: 'Cert ID Field' },
      { regex: /(?:registration\s*(?:no|number|#)[:\s]*)([A-Z0-9\/\-]{4,25})/gi, confidence: 93, name: 'Registration Number' },
      { regex: /(?:id\s*(?:number|no|#)?[:\s]*)([A-Z0-9\/\-]{4,25})/gi, confidence: 90, name: 'ID Number' },
      { regex: /(?:serial\s*(?:no|number|#)?[:\s]*)([A-Z0-9\/\-]{4,25})/gi, confidence: 88, name: 'Serial Number' },
      { regex: /(?:roll\s*(?:no|number|#)?[:\s]*)([A-Z0-9\/\-]{4,25})/gi, confidence: 87, name: 'Roll Number' },
      { regex: /(?:enrollment\s*(?:no|number|#)?[:\s]*)([A-Z0-9\/\-]{4,25})/gi, confidence: 89, name: 'Enrollment Number' },
      
      // General hyphenated formats
      { regex: /\b([A-Z]{2,6}-\d{3,6}(?:-\d{2,6})?)\b/g, confidence: 85, name: 'Hyphenated Format' },
      { regex: /\b([A-Z]{2,6}\/\d{3,6}(?:\/\d{2,6})?)\b/g, confidence: 84, name: 'Slash Format' },
      
      // Year-based formats
      { regex: /\b(20\d{2}-\d{3,6})\b/g, confidence: 86, name: 'Year-Hyphen Format' },
      { regex: /\b(20\d{2}\/\d{3,6})\b/g, confidence: 85, name: 'Year-Slash Format' },
      
      // Alphanumeric formats (must have both letters and numbers)
      { regex: /\b([A-Z]{3,6}\d{4,10})\b/g, confidence: 80, name: 'Alphanumeric Format' },
      { regex: /\b(\d{4,10}[A-Z]{3,6})\b/g, confidence: 80, name: 'Numeric-Alphabetic Format' },
    ];

    // Process each pattern
    patterns.forEach(pattern => {
      const regex = new RegExp(pattern.regex);
      let match;
      
      while ((match = regex.exec(cleanText)) !== null) {
        let potentialId = match[1] ? match[1].trim() : match[0].trim();
        
        // Basic validation
        if (potentialId.length < 5 || potentialId.length > 30) {
          continue;
        }
        
        // Must have at least 2 numbers
        const numberCount = (potentialId.match(/\d/g) || []).length;
        if (numberCount < 2) {
          continue;
        }
        
        // Check for common false positive words (but don't be too aggressive)
        const upperId = potentialId.toUpperCase();
        const falsePositiveWords = ['CERTIFICATE', 'CERTIFIED', 'STANDARD', 'STANDARDS', 'ISSUED', 'DATE'];
        
        let isFalsePositive = false;
        for (const fp of falsePositiveWords) {
          if (upperId === fp) {
            isFalsePositive = true;
            break;
          }
        }
        
        if (isFalsePositive) {
          continue;
        }
        
        // Calculate confidence
        let adjustedConfidence = pattern.confidence;
        
        // Boost confidence for exact format matches
        if (/^[A-Z]{2,4}-\d{4}-\d{3,4}$/.test(potentialId)) {
          adjustedConfidence += 2;
        }
        
        // Boost confidence for having hyphens or slashes
        const hyphenCount = (potentialId.match(/[-]/g) || []).length;
        const slashCount = (potentialId.match(/[/]/g) || []).length;
        if (hyphenCount >= 1 || slashCount >= 1) {
          adjustedConfidence += 3;
        }
        
        // Ensure confidence doesn't exceed 100
        adjustedConfidence = Math.min(adjustedConfidence, 100);
        
        candidates.push({
          id: potentialId,
          confidence: adjustedConfidence,
          pattern: pattern.name,
          context: match.input.substring(Math.max(0, match.index - 30), Math.min(match.input.length, match.index + 50))
        });
      }
    });

    // Deduplicate and sort by confidence
    const uniqueCandidates = [];
    const seenIds = new Set();
    
    candidates
      .sort((a, b) => b.confidence - a.confidence)
      .forEach(candidate => {
        const normalizedId = candidate.id.toUpperCase();
        if (!seenIds.has(normalizedId)) {
          seenIds.add(normalizedId);
          uniqueCandidates.push(candidate);
        }
      });

    console.log('Detected certificate candidates:', uniqueCandidates);
    
    // Return top 5 candidates
    return uniqueCandidates.slice(0, 5);
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select a PDF certificate file first.');
      return;
    }

    if (!certificateId.trim()) {
      setMessage('Please provide a Certificate ID. This is required for blockchain storage.');
      return;
    }

    setIsLoading(true);
    setMessage('Uploading to blockchain and IPFS storage...');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('certificateId', certificateId.trim());

    try {
      const response = await fetch('/api/upload-certificate', {
        method: 'POST',
        body: formData,
      });
      
      const result = await response.json();
      
      if (result.success) {
        setMessage(`Certificate successfully issued on the blockchain!
        
Certificate ID: ${result.certificateId}
IPFS Hash: ${result.ipfsHash}
Transaction: Verified on Ethereum network`);

        setFile(null);
        setCertificateId('');
        setExtractedOptions([]);
        setConfidence(0);
        document.getElementById('file-upload').value = '';
      } else {
        setMessage(`Upload failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      setMessage('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4 px-4 py-2 bg-gray-100 rounded-full border border-gray-200">
            <svg className="w-4 h-4 text-gray-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-sm text-gray-600">Institution Certificate Portal</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Issue Blockchain Certificate
          </h1>
          <p className="text-gray-600 text-lg">
            Upload student certificates for secure storage on IPFS and Ethereum blockchain
          </p>
        </div>

        {/* Upload Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
          
          {/* File Upload */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Certificate Document (PDF)
            </label>
            <div 
              className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 transition-all hover:border-emerald-400 hover:bg-gray-100 cursor-pointer group"
              onClick={() => document.getElementById('file-upload').click()}
            >
              <input 
                type="file" 
                id="file-upload" 
                accept=".pdf" 
                onChange={handleFileChange} 
                className="hidden" 
              />
              
              {file ? (
                <div className="text-emerald-600">
                  <svg className="w-12 h-12 mx-auto mb-3 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="font-semibold text-lg">{file.name}</p>
                  <p className="text-sm text-emerald-600 mt-2">
                    {isExtracting ? 'OCR analysis in progress...' : 'Document ready for upload'}
                  </p>
                </div>
              ) : (
                <div className="text-gray-500 group-hover:text-gray-700 transition-colors">
                  <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="font-semibold text-lg">Click to upload PDF certificate</p>
                  <p className="text-sm text-gray-400 mt-2">OCR will automatically extract certificate ID</p>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Supported format: PDF only | Max size: 10MB
            </p>
          </div>

          {/* Certificate ID */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Certificate ID
              {confidence > 0 && (
                <span className={`ml-3 text-xs px-3 py-1 rounded-full ${
                  confidence >= 85 ? 'bg-green-100 text-green-700' :
                  confidence >= 70 ? 'bg-yellow-100 text-yellow-700' :
                  'bg-orange-100 text-orange-700'
                }`}>
                  {confidence}% confidence
                </span>
              )}
            </label>
            <input
              type="text"
              value={certificateId}
              onChange={(e) => setCertificateId(e.target.value)}
              placeholder={isExtracting ? "Processing document with OCR..." : "Auto-detected ID will appear here"}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all font-mono"
              disabled={isExtracting}
            />
            {isExtracting && (
              <div className="mt-3 flex items-center text-sm text-emerald-600">
                <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing document with OCR technology...
              </div>
            )}
          </div>

          {/* Alternative Options */}
          {extractedOptions.length > 1 && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center mb-3">
                <svg className="w-5 h-5 text-gray-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-sm font-semibold text-gray-700">Alternative detected IDs:</p>
              </div>
              <div className="space-y-2">
                {extractedOptions.slice(1).map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setCertificateId(option.id);
                      setConfidence(option.confidence);
                    }}
                    className="w-full text-left px-3 py-2 bg-white rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
                  >
                    <span className="font-mono font-medium">{option.id}</span>
                    <span className="text-xs text-gray-500 ml-3">
                      ({option.confidence}% - {option.pattern})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={isLoading || isExtracting || !file || !certificateId}
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white py-4 rounded-lg font-semibold text-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing Blockchain Transaction...
              </span>
            ) : (
              'Issue Certificate on Blockchain'
            )}
          </button>

          {/* Status Message */}
          {message && (
            <div className={`mt-6 p-5 rounded-lg border-2 ${
              message.includes('successfully') 
                ? 'bg-green-50 border-green-200 text-green-800'
                : message.includes('failed') || message.includes('error')
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}>
              <pre className="whitespace-pre-wrap text-sm font-medium">{message}</pre>
            </div>
          )}

        </div>

        {/* OCR Features Info */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200 text-center">
            <svg className="w-8 h-8 mx-auto mb-2 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <p className="text-sm font-semibold text-gray-800">OCR Technology</p>
            <p className="text-xs text-gray-500 mt-1">Tesseract.js</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200 text-center">
            <svg className="w-8 h-8 mx-auto mb-2 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm font-semibold text-gray-800">Pattern Recognition</p>
            <p className="text-xs text-gray-500 mt-1">12+ detection patterns</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200 text-center">
            <svg className="w-8 h-8 mx-auto mb-2 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <p className="text-sm font-semibold text-gray-800">Confidence Scoring</p>
            <p className="text-xs text-gray-500 mt-1">AI-powered analysis</p>
          </div>
        </div>

        {/* Technical Details */}
        <div className="mt-6 text-center">
          <details className="text-sm text-gray-600">
            <summary className="cursor-pointer font-semibold hover:text-emerald-600">Technical Implementation Details</summary>
            <div className="mt-4 p-4 bg-white rounded-lg shadow-md border border-gray-200 text-left">
              <p className="mb-2 text-gray-700"><strong className="text-gray-800">OCR Engine:</strong> Tesseract.js with optimized parameters for certificate documents</p>
              <p className="mb-2 text-gray-700"><strong className="text-gray-800">PDF Processing:</strong> Multi-page analysis (up to 2 pages) with 2.5x scaling for accuracy</p>
              <p className="mb-2 text-gray-700"><strong className="text-gray-800">Pattern Recognition:</strong> 12 intelligent patterns with context analysis</p>
              <p className="mb-2 text-gray-700"><strong className="text-gray-800">Validation Rules:</strong> Minimum 2 numbers, 5-30 characters, false positive filtering</p>
              <p className="text-gray-700"><strong className="text-gray-800">Blockchain Integration:</strong> Ethereum smart contracts + IPFS for decentralized storage</p>
            </div>
          </details>
        </div>

      </div>
    </div>
  );
}