// components/Features.js
'use client';

import React from 'react';
import { Scissors, Move, Zap, Shield } from 'lucide-react';

const features = [
  {
    icon: Scissors,
    title: 'Surgical Precision',
    description: 'Extract exactly the pages you need with visual selection. No more guessing page numbers.',
  },
  {
    icon: Move,  // Changed from DragDrop to Move
    title: 'Drag & Drop Reorder',
    description: 'Easily rearrange pages by dragging them to the perfect order before extraction.',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Process documents up to 500MB in seconds. No upload delays or processing queues.',
  },
  {
    icon: Shield,
    title: 'No Watermarks',
    description: 'Clean PDFs every time. No watermarks, no hidden fees, no limits.',
  },
];

const Features = () => {
  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
          Ready to pull your pages?
        </h2>
        <p className="max-w-2xl mx-auto text-lg text-gray-600">
          Stop wrestling with heavy software just to extract a few pages. Get in, get your pages, get out.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {features.map((feature, index) => (
          <div
            key={index}
            className="bg-white rounded-xl p-6 border border-gray-100 hover:border-gray-200 hover:shadow-md transition"
          >
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
              <feature.icon className="w-6 h-6 text-gray-700" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
            <p className="text-gray-600">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* Trust badge */}
      <div className="mt-16 text-center">
        <div className="inline-flex items-center gap-6 bg-gray-50 rounded-full px-6 py-3">
          <span className="text-sm text-gray-600">✓ Free forever plan</span>
          <span className="w-px h-6 bg-gray-300"></span>
          <span className="text-sm text-gray-600">✓ No credit card required</span>
        </div>
      </div>
    </section>
  );
};

export default Features;