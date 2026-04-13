'use client';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-white space-y-8">
              <div className="inline-flex items-center space-x-2 bg-white/5 px-4 py-2 rounded-lg border border-white/10">
                <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>
                <span className="text-sm font-mono text-gray-300">FINAL YEAR PROJECT · 2026</span>
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
                Decentralized Certificate
                <span className="block text-emerald-400">
                  Verification System
                </span>
              </h1>
              
              <p className="text-xl text-gray-300 leading-relaxed max-w-lg">
                A blockchain-based solution combining smart contracts and OCR technology 
                for secure, immutable academic credential verification.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <a
                  href="/institution/login"  
                  className="group px-8 py-4 bg-emerald-500 text-white rounded-lg font-semibold text-lg shadow-lg hover:bg-emerald-600 transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  <span>Institution Portal</span>
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>

                <a
                  href="/company/verify"
                  className="px-8 py-4 bg-white/5 text-white border border-white/10 rounded-lg font-semibold text-lg hover:bg-white/10 transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <span>Verify Certificate</span>
                </a>
              </div>

              {/* Tech Stack Highlights */}
              <div className="flex flex-wrap gap-6 pt-8 border-t border-white/10">
                <div className="flex items-center space-x-2">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="text-gray-300 text-sm">Ethereum Blockchain</span>
                </div>
                <div className="flex items-center space-x-2">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <span className="text-gray-300 text-sm">Tesseract OCR</span>
                </div>
                <div className="flex items-center space-x-2">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                  <span className="text-gray-300 text-sm">IPFS Storage</span>
                </div>
              </div>
            </div>

            {/* Right Content - System Architecture Card */}
            <div className="relative">
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700">
                <div className="space-y-6">
                  <div className="flex items-center space-x-3">
                    <div className="bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
                      <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 9H9l-1-9z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">System Architecture</h3>
                      <p className="text-gray-400 text-sm">Three-layer design</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                      <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                        <span className="text-emerald-400 text-sm font-mono">1</span>
                      </div>
                      <div>
                        <span className="text-gray-200 font-medium">Presentation Layer</span>
                        <p className="text-gray-400 text-sm">Next.js · React · TailwindCSS</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                      <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                        <span className="text-emerald-400 text-sm font-mono">2</span>
                      </div>
                      <div>
                        <span className="text-gray-200 font-medium">Application Layer</span>
                        <p className="text-gray-400 text-sm">Smart Contracts · OCR Engine · Node.js</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                      <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                        <span className="text-emerald-400 text-sm font-mono">3</span>
                      </div>
                      <div>
                        <span className="text-gray-200 font-medium">Data Layer</span>
                        <p className="text-gray-400 text-sm">Ethereum · IPFS · MongoDB</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
              Core Features
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Combining blockchain security with practical document processing
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group border border-gray-200 rounded-xl p-8 hover:border-emerald-200 hover:shadow-lg transition-all duration-200">
              <div className="bg-gray-50 w-12 h-12 rounded-lg flex items-center justify-center mb-6 group-hover:bg-emerald-50 transition-colors">
                <svg className="w-6 h-6 text-gray-700 group-hover:text-emerald-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Smart Contract Integration</h3>
              <p className="text-gray-600 leading-relaxed">
                Certificates are issued and verified through Ethereum smart contracts, 
                ensuring complete immutability and transparency.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group border border-gray-200 rounded-xl p-8 hover:border-emerald-200 hover:shadow-lg transition-all duration-200">
              <div className="bg-gray-50 w-12 h-12 rounded-lg flex items-center justify-center mb-6 group-hover:bg-emerald-50 transition-colors">
                <svg className="w-6 h-6 text-gray-700 group-hover:text-emerald-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Multi-Pass OCR Processing</h3>
              <p className="text-gray-600 leading-relaxed">
                Advanced Tesseract OCR with image preprocessing for accurate 
                certificate ID extraction from scanned documents.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group border border-gray-200 rounded-xl p-8 hover:border-emerald-200 hover:shadow-lg transition-all duration-200">
              <div className="bg-gray-50 w-12 h-12 rounded-lg flex items-center justify-center mb-6 group-hover:bg-emerald-50 transition-colors">
                <svg className="w-6 h-6 text-gray-700 group-hover:text-emerald-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2 1.5 4 4 4h8c2.5 0 4-2 4-4V7c0-2-1.5-4-4-4H8c-2.5 0-4 2-4 4z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h8M8 11h8M8 15h4" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Decentralized Storage</h3>
              <p className="text-gray-600 leading-relaxed">
                Certificate metadata stored on IPFS with blockchain-anchored 
                hashes for verifiable authenticity.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Implementation Section */}
      <div className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
              Technical Implementation
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              How the system works under the hood
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 border border-gray-200">
              <div className="bg-gray-900 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                <span className="text-white font-mono text-lg">01</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Certificate Issuance</h3>
              <p className="text-gray-600 mb-4">
                Institutions upload certificates → OCR extracts metadata → Smart contract generates unique hash → IPFS stores document → Certificate ID issued
              </p>
              <div className="pt-4 border-t border-gray-100">
                <span className="text-xs font-mono text-gray-500">Solidity · Web3.js · Multer</span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-8 border border-gray-200">
              <div className="bg-gray-900 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                <span className="text-white font-mono text-lg">02</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Verification Process</h3>
              <p className="text-gray-600 mb-4">
                Upload certificate → OCR extracts ID → Query blockchain → Compare hashes → Return verification status with timestamp
              </p>
              <div className="pt-4 border-t border-gray-100">
                <span className="text-xs font-mono text-gray-500">Tesseract.js · Ethers.js · REST API</span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-8 border border-gray-200">
              <div className="bg-gray-900 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                <span className="text-white font-mono text-lg">03</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Security Measures</h3>
              <p className="text-gray-600 mb-4">
                Cryptographic hashing · Immutable ledger · Decentralized storage · Rate limiting · Input validation · JWT authentication
              </p>
              <div className="pt-4 border-t border-gray-100">
                <span className="text-xs font-mono text-gray-500">SHA-256 · JWT · bcrypt</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6 tracking-tight">
            Ready to Explore the System?
          </h2>
          <p className="text-xl text-gray-300 mb-10">
            Access the institution portal or verify a certificate to see the technology in action
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/institution/login"  
              className="px-8 py-4 bg-emerald-500 text-white rounded-lg font-semibold text-lg shadow-lg hover:bg-emerald-600 transition-all duration-200"
            >
              Institution Portal
            </a>
            <a
              href="/company/verify"
              className="px-8 py-4 bg-white/5 text-white border border-white/10 rounded-lg font-semibold text-lg hover:bg-white/10 transition-all duration-200"
            >
              Verify Certificate
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}