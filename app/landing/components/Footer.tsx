// components/Footer.js
'use client';

import React from 'react';
import Link from 'next/link';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="text-2xl font-bold text-gray-900">
              PagePull
            </Link>
            <p className="text-sm text-gray-500 mt-2 max-w-xs">
              The precision tool for extracting, rearranging, and building new PDFs in seconds.
              Like a surgical instrument for your documents.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Product</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><Link href="#features" className="hover:text-gray-900 transition">Features</Link></li>
              <li><Link href="#how-it-works" className="hover:text-gray-900 transition">How it works</Link></li>
              <li><Link href="#pricing" className="hover:text-gray-900 transition">Pricing</Link></li>
              <li><Link href="#changelog" className="hover:text-gray-900 transition">Changelog</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Legal</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><Link href="/privacy" className="hover:text-gray-900 transition">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-gray-900 transition">Terms of Service</Link></li>
              <li><Link href="/cookies" className="hover:text-gray-900 transition">Cookie Policy</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Get Started</h4>
            <Link
              href="/signup"
              className="block w-full bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition text-sm text-center"
            >
              Create Free Account
            </Link>
            <p className="text-xs text-gray-400 mt-2">No credit card required</p>
          </div>
        </div>
        <div className="border-t border-gray-100 pt-8 text-center text-sm text-gray-500">
          <p>&copy; 2026 PagePull. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;