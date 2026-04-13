export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-gray-900 to-gray-800 text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-gradient-to-br from-emerald-500 to-teal-500 p-2 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold">Decentralized Certificate Verification</h3>
                <p className="text-gray-400 text-xs mt-0.5">Final Year Project · 2026</p>
              </div>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              A blockchain-based system for secure academic credential verification using 
              Ethereum smart contracts, OCR technology, and IPFS storage.
            </p>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4 text-gray-200">Quick Links</h4>
            <ul className="space-y-2 text-gray-300">
              <li><a href="/institution/login" className="hover:text-emerald-400 transition-colors">Institution Portal</a></li>
              <li><a href="/company/verify" className="hover:text-emerald-400 transition-colors">Verify Certificate</a></li>
              <li><a href="/admin/login" className="hover:text-emerald-400 transition-colors">Admin Access</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4 text-gray-200">Tech Stack</h4>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-emerald-600/20 text-emerald-300 rounded-full text-xs font-mono border border-emerald-500/20">Ethereum</span>
              <span className="px-3 py-1 bg-emerald-600/20 text-emerald-300 rounded-full text-xs font-mono border border-emerald-500/20">Solidity</span>
              <span className="px-3 py-1 bg-emerald-600/20 text-emerald-300 rounded-full text-xs font-mono border border-emerald-500/20">Tesseract OCR</span>
              <span className="px-3 py-1 bg-emerald-600/20 text-emerald-300 rounded-full text-xs font-mono border border-emerald-500/20">IPFS</span>
              <span className="px-3 py-1 bg-emerald-600/20 text-emerald-300 rounded-full text-xs font-mono border border-emerald-500/20">Next.js</span>
              <span className="px-3 py-1 bg-emerald-600/20 text-emerald-300 rounded-full text-xs font-mono border border-emerald-500/20">Web3.js</span>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-700">
              <p className="text-xs text-gray-400">
                🔒 Smart Contract Secured · 📄 Immutable Records · 🤖 AI-Powered OCR
              </p>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-10 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            © 2026 Final Year Project · Department of Computer Science
          </p>
          <p className="text-gray-500 text-xs mt-2">
            Developed for academic purposes as part of the final year curriculum
          </p>
        </div>
      </div>
    </footer>
  );
}