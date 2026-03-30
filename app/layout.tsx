import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Twitter, Mail, Shield, FileText } from "lucide-react";

const inter = Inter({
  subsets: ["latin"],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: "Tweeply - Manychat for X",
  description: "Automate Twitter replies and 10x your lead generation with smart auto-responses.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans bg-white text-gray-900 antialiased">
        <div className="min-h-screen flex flex-col">
          {/* Minimal Header */}
          <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
            <div className="container mx-auto px-6 py-5 max-w-7xl">
              <div className="flex items-center justify-between">
                <Link href="/" className="text-xl font-semibold tracking-tight">
                  Tweeply
                </Link>
                <nav className="hidden md:flex items-center gap-8">
                  <Link href="/#how-it-works" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                    How it Works
                  </Link>
                  <Link href="/#features" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                    Features
                  </Link>
                  <Link href="/auth" className="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors">
                    Get Started
                  </Link>
                </nav>
              </div>
            </div>
          </header>

          {/* Main Content with top padding for fixed header */}
          <main className="flex-1 pt-20">
            {children}
          </main>

          {/* Comprehensive Footer */}
          <footer className="bg-gray-900 text-gray-300">
            <div className="container mx-auto px-6 py-16 max-w-7xl">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                {/* Company Info */}
                <div className="space-y-4">
                  <h3 className="text-white text-lg font-semibold">Tweeply</h3>
                  <p className="text-sm">
                    The smartest way to automate Twitter replies and capture leads 24/7.
                  </p>
                  <div className="flex items-center gap-4">
                    <a href="https://twitter.com" className="hover:text-white transition-colors">
                      <Twitter className="h-5 w-5" />
                    </a>
                    <a href="mailto:support@tweeply.com" className="hover:text-white transition-colors">
                      <Mail className="h-5 w-5" />
                    </a>
                  </div>
                </div>

                {/* Product */}
                <div className="space-y-4">
                  <h4 className="text-white font-semibold">Product</h4>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <Link href="/#features" className="hover:text-white transition-colors">
                        Features
                      </Link>
                    </li>
                    <li>
                      <Link href="/#how-it-works" className="hover:text-white transition-colors">
                        How it Works
                      </Link>
                    </li>
                    <li>
                      <Link href="/pricing" className="hover:text-white transition-colors">
                        Pricing
                      </Link>
                    </li>
                    <li>
                      <Link href="/auth" className="hover:text-white transition-colors">
                        Get Started
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Support */}
                <div className="space-y-4">
                  <h4 className="text-white font-semibold">Support</h4>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <Link href="/docs" className="hover:text-white transition-colors">
                        Documentation
                      </Link>
                    </li>
                    <li>
                      <Link href="/help" className="hover:text-white transition-colors">
                        Help Center
                      </Link>
                    </li>
                    <li>
                      <a href="mailto:support@tweeply.com" className="hover:text-white transition-colors">
                        Contact Us
                      </a>
                    </li>
                    <li>
                      <Link href="/status" className="hover:text-white transition-colors">
                        System Status
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Legal */}
                <div className="space-y-4">
                  <h4 className="text-white font-semibold">Legal</h4>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <Link href="/privacy" className="hover:text-white transition-colors">
                        Privacy Policy
                      </Link>
                    </li>
                    <li>
                      <Link href="/terms" className="hover:text-white transition-colors">
                        Terms of Service
                      </Link>
                    </li>
                    <li>
                      <Link href="/cookies" className="hover:text-white transition-colors">
                        Cookie Policy
                      </Link>
                    </li>
                    <li>
                      <Link href="/gdpr" className="hover:text-white transition-colors">
                        GDPR
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="border-t border-gray-800 mt-12 pt-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  <p className="text-sm">
                    © 2024 Tweeply. All rights reserved.
                  </p>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      <span>SSL Secured</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      <span>GDPR Compliant</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
} 