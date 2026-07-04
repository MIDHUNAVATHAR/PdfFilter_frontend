// app/landing/components/Hero.tsx
'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

// Dynamically import the 3D component with no SSR
const PDF3DVisualization = dynamic(
  () => import('./Pdf3dVisualization'), // This will look for PDF3DVisualization.tsx in the same directory
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-[400px] sm:h-[500px] bg-gray-100 rounded-xl flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
          <span className="text-sm text-gray-500">Loading 3D Visualization...</span>
        </div>
      </div>
    )
  }
);

const Hero = () => {
  return (
    <section className="pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center">
        {/* Badge */}
        <div className="inline-flex items-center bg-gray-100 rounded-full px-4 py-1.5 mb-6">
          <span className="text-sm font-medium text-gray-700">PagePull v1.0 is live</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
          Extract PDF pages
          <br />
          <span className="relative inline-block">
            with surgical precision.
            <span className="absolute bottom-2 left-0 w-full h-3 bg-yellow-200 opacity-50 -z-10"></span>
          </span>
        </h1>

        {/* Description */}
        <p className="max-w-2xl mx-auto text-lg sm:text-xl text-gray-600 mb-8">
          Upload a bloated PDF. Pick exactly the pages you need.
          Download a clean, new document in seconds. No watermarks, no limits.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-8">
          <Link
            href="/extract"
            className="w-full sm:w-auto bg-black text-white px-8 py-3 rounded-lg font-medium hover:bg-gray-800 transition flex items-center justify-center gap-2"
          >
            Start Extracting Free
            <ArrowRight size={20} />
          </Link>
          <Link
            href="/signup"
            className="w-full sm:w-auto border border-gray-300 text-gray-700 px-8 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
          >
            Create Free Account
          </Link>
        </div>

        {/* Trust indicators */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
            Free forever plan
          </span>
          <span className="hidden sm:block">•</span>
          <span>No credit card required</span>
        </div>

        {/* 3D PDF Visualization */}
        <div className="mt-12 max-w-4xl mx-auto">
          <PDF3DVisualization />
        </div>
      </div>
    </section>
  );
};

export default Hero;