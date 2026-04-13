import './globals.css'
import Navigation from './components/Navigation'
import Footer from './components/Footer'

export const metadata = {
  title: 'Decentralized Certificate Verification System | FYP 2026',
  description: 'A blockchain-based solution for secure academic credential verification using Ethereum smart contracts and OCR technology.',
  keywords: 'blockchain, certificate verification, smart contracts, OCR, ethereum, academic credentials',
  authors: [{ name: 'Final Year Project Team' }],
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white">
        {/* Navigation */}
        <Navigation />
        
        {/* Main Content */}
        <main className="relative">
          {children}
        </main>

        {/* Footer */}
        <Footer />
      </body>
    </html>
  )
}