// components/HowItWorks.js
'use client';

import React from 'react';
import { Upload, MousePointer, Download } from 'lucide-react';

const steps = [
  {
    icon: Upload,
    number: 1,
    title: 'Drop your file',
    description: 'Drag and drop any PDF up to 500MB directly into your browser.',
  },
  {
    icon: MousePointer,
    number: 2,
    title: 'Click your pages',
    description: 'Visually select the pages you want to keep. Drag to reorder them if needed.',
  },
  {
    icon: Download,
    number: 3,
    title: 'Pull and download',
    description: 'Hit extract and instantly download your new, focused PDF document.',
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Three steps to a cleaner document.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-20 left-1/2 w-full h-0.5 bg-gray-300">
                  <div className="absolute -right-2 -top-1.5 w-3 h-3 bg-gray-300 rotate-45"></div>
                </div>
              )}
              <div className="bg-white rounded-xl p-8 text-center shadow-sm border border-gray-100 relative z-10">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <step.icon className="w-8 h-8 text-gray-700" />
                </div>
                <div className="inline-flex items-center justify-center w-8 h-8 bg-black text-white rounded-full text-sm font-bold mb-3">
                  {step.number}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile step indicator */}
        <div className="md:hidden flex justify-center gap-2 mt-8">
          {steps.map((_, index) => (
            <div
              key={index}
              className="w-2 h-2 rounded-full bg-gray-400"
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;