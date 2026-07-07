'use client';

import React, { useState ,useEffect} from 'react';
import { AuthService } from '@/services/auth.service';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
   const router = useRouter();

  const scrollToHowItsWork = () => {
  document.getElementById("how-it-works")?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });


};


    useEffect(() => {
        const checkAuth = async () => {
          
            try {
                await AuthService.verify();
                console.log("auth service verify api call from langing page.....")
                router.push("/get-started");
            } catch {
                // Silent catch: user remains on the landing page if not authenticated
                
            }
        };
        checkAuth();  
    }, [router]);

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0 flex items-center">
            <span className="text-2xl font-bold text-gray-900">Pdf Extractor</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {/* <Link href="#how-it-works" className="text-gray-600 hover:text-gray-900 transition">
              
            </Link> */}
            <button onClick={scrollToHowItsWork} className="text-gray-600 hover:text-gray-900 transition">
             How it works
            </button>
          
            <Link href="/signin" className="text-gray-600 hover:text-gray-900 transition">
              Sign In
            </Link>
            <Link
              href="/get-started"
              className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-600 hover:text-gray-900 focus:outline-none"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-100">
          <div className="px-4 pt-2 pb-4 space-y-2">
           
            <Link
              href="#how-it-works"
              className="block text-gray-600 hover:text-gray-900 py-2"
              onClick={() => setIsOpen(false)}
            >
              How it works
            </Link>
         
            <Link
              href="/signin"
              className="block text-gray-600 hover:text-gray-900 py-2"
              onClick={() => setIsOpen(false)}
            >
              Sign In
            </Link>
            <Link
              href="/get-started"
              className="block w-full bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition text-center"
              onClick={() => setIsOpen(false)}
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;