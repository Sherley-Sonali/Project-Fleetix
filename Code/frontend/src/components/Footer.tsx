import React, { useState } from 'react';
import Link from 'next/link';

const Footer: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  return (
    <footer className={`${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
              <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>Navigation</h3>
              <ul className="mt-4 space-y-2">
                  <li>
                      <Link href="/" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                          Home
                      </Link>
                  </li>
                  <li>
                      <Link href="/features" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                          Features
                      </Link>
                  </li>
              </ul>
          </div>
          <div>
              <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>About</h3>
              <ul className="mt-4 space-y-2">
                  <li>
                      <Link href="/about" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                          About Us
                      </Link>
                  </li>
                  <li>
                      <Link href="/contact" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                          Contact
                      </Link>
                  </li>
              </ul>
          </div>
          <div>
              <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>Resources</h3>
              <ul className="mt-4 space-y-2">
                  <li>
                      <Link href="/docs" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                          Documentation
                      </Link>
                  </li>
                  <li>
                      <Link href="/github" className={`text-base ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                          GitHub Repository
                      </Link>
                  </li>
              </ul>
          </div>
        </div>
        <div className={`mt-8 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} pt-6 md:flex md:items-center md:justify-between transition-colors duration-300`}>
            <p className={`text-base ${isDarkMode ? 'text-gray-300' : 'text-gray-500'} transition-colors duration-300`}>© 2025 Fleetix. College Project - Team 28</p>
            <div className="mt-4 flex space-x-6 md:mt-0">
                <Link href="https://github.com" className={`${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-500 hover:text-gray-900'} hover:text-green-500 transition-colors duration-300`}>
                    <span className="sr-only">GitHub</span>
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                    </svg>
                </Link>
            </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;