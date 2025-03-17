import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Moon, Sun, Github, Twitter, Linkedin, Instagram } from 'lucide-react';

const Footer: React.FC = () => {
  // Get initial theme from system/localStorage
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [year, setYear] = useState<number>(2025);

  // Sync with system theme preference and localStorage on mount
  useEffect(() => {
    // Check localStorage first
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
    } else {
      // Fall back to system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDarkMode(prefersDark);
    }
    
    // Set current year
    setYear(new Date().getFullYear());
  }, []);

  // Toggle theme
  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  return (
    <footer className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">

        {/* Main Links Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center mb-4">
              <div className="h-8 w-8 rounded-full bg-green-600 flex items-center justify-center mr-2">
                <span className="text-white font-bold">F</span>
              </div>
              <span className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                Fleetix
              </span>
            </div>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mb-4 transition-colors duration-300`}>
              Fleet management made simple for college projects, startups, and businesses.
            </p>
            <button
              onClick={toggleTheme}
              className={`flex items-center space-x-2 p-2 rounded-md ${isDarkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'} transition-colors duration-300`}
            >
              {isDarkMode ? (
                <>
                  <Sun size={18} />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon size={18} />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
          
          <div>
            <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
              Navigation
            </h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 flex items-center space-x-1 transition-colors duration-300`}>
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link href="/demo" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 flex items-center space-x-1 transition-colors duration-300`}>
                  <span>Features</span>
                </Link>
              </li>
              <li>
                <Link href="https://developers.google.com/maps/billing-and-pricing/pricing-india" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 flex items-center space-x-1 transition-colors duration-300`}>
                  <span>Pricing</span>
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
              About Us
            </h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/about" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                  Our Team
                </Link>
              </li>
              <li>
                <Link href="/about" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                  Our Mission
                </Link>
              </li>
              <li>
                <Link href="/team" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
              Resources
            </h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="https://github.com" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                  Documentation
                </Link>
              </li>

              <li>
                <Link href="https://github.com" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                  GitHub Repository
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        {/* Bottom Section with Copyright and Social Links */}
        <div className={`mt-12 pt-8 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} md:flex md:items-center md:justify-between transition-colors duration-300`}>
          <p className={`text-base ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} transition-colors duration-300`}>
            © {year} Fleetix. College Project - Team 28. All rights reserved.
          </p>
          <div className="mt-6 md:mt-0">
            <div className="flex space-x-6">
              <Link href="https://github.com" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                <span className="sr-only">GitHub</span>
                <Github size={20} />
              </Link>
              <Link href="https://twitter.com" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                <span className="sr-only">Twitter</span>
                <Twitter size={20} />
              </Link>
              <Link href="https://linkedin.com" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                <span className="sr-only">LinkedIn</span>
                <Linkedin size={20} />
              </Link>
              <Link href="https://instagram.com" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                <span className="sr-only">Instagram</span>
                <Instagram size={20} />
              </Link>
            </div>
          </div>
        </div>
        
        {/* Legal Links */}
        <div className="mt-8 flex flex-wrap justify-center space-x-6">
          <Link href="/privacy" className={`text-sm ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
            Privacy Policy
          </Link>
          <Link href="/terms" className={`text-sm ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
            Terms of Service
          </Link>
          <Link href="/cookies" className={`text-sm ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
            Cookie Policy
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;