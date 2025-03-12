"use client";

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function TeamPage() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  useEffect(() => {
    // Check for saved theme preference in localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
    } else if (savedTheme === 'light') {
      setIsDarkMode(false);
    } else {
      // If no preference is set, check for system preference
      const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDarkMode(prefersDarkMode);
      localStorage.setItem('theme', prefersDarkMode ? 'dark' : 'light');
    }
  }, []);

  const toggleTheme = () => {
    const newDarkModeValue = !isDarkMode;
    setIsDarkMode(newDarkModeValue);
    localStorage.setItem('theme', newDarkModeValue ? 'dark' : 'light');

    // Apply theme to document if needed for global theming
    if (newDarkModeValue) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Client team members
  const clientMembers = [
    {
      name: "Dr. Prabhu Venkataraman",
      role: "Project Client",
      description: "Associate Professor at Department of Computer Science and Engineering at IIT Hyderabad.",
      imageUrl: "/team/client1.jpg"
    },
    {
      name: "Dr. Sathya Peri",
      role: "Project Client",
      description: "Professor at Department of Computer Science and Engineering, focusing on distributed systems and algorithms.",
      imageUrl: "/team/client2.jpg"
    }
  ];

  // Teaching Assistants
  const taMembers = [
    {
      name: "Rishab Sharma",
      role: "Teaching Assistant",
      description: "PhD candidate specializing in distributed systems and optimization algorithms.",
      imageUrl: "/team/ta1.jpg"
    },
    {
      name: "Meera Patel",
      role: "Teaching Assistant",
      description: "PhD candidate with expertise in GIS and spatial data analysis for transportation systems.",
      imageUrl: "/team/ta2.jpg"
    }
  ];

  // Student developers
  const developerMembers = [
    {
      name: "Jaya Kumar",
      role: "Frontend Developer",
      description: "Specializes in React and Next.js development with a focus on responsive design and user experience.",
      imageUrl: "/team/dev1.jpg"
    },
    {
      name: "Priya Sharma",
      role: "Backend Developer",
      description: "Expert in server-side technologies, database design, and API development using Node.js and Express.",
      imageUrl: "/team/dev2.jpg"
    },
    {
      name: "Rahul Verma",
      role: "Full-Stack Developer",
      description: "Combines frontend and backend expertise to create seamless, integrated solutions for complex problems.",
      imageUrl: "/team/dev3.jpg"
    },
    {
      name: "Ananya Patel",
      role: "GIS Specialist",
      description: "Focuses on geographic information systems and mapping technologies for route optimization.",
      imageUrl: "/team/dev4.jpg"
    },
    {
      name: "Vikram Singh",
      role: "UI/UX Designer",
      description: "Creates intuitive and visually appealing interfaces with a focus on user experience and accessibility.",
      imageUrl: "/team/dev5.jpg"
    },
    {
      name: "Divya Gupta",
      role: "DevOps Engineer",
      description: "Manages deployment, continuous integration, and infrastructure for seamless development workflows.",
      imageUrl: "/team/dev6.jpg"
    }
  ];

  // Function to render team section
  const renderTeamSection = (title, description, members) => {
    return (
      <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'} py-20 transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl text-green-500 font-semibold tracking-wide uppercase">{title}</h2>
            <p className={`mt-2 text-3xl leading-8 font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'} sm:text-4xl transition-colors duration-300`}>
              {description}
            </p>
          </div>

          <div className={`mt-12 grid gap-8 ${members.length <= 3 ? 'md:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
            {members.map((member, index) => (
              <div 
                key={index} 
                className={`${isDarkMode ? 'bg-gray-700' : 'bg-white'} rounded-lg shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-300`}
              >
                <div className={`h-48 ${isDarkMode ? 'bg-gray-600' : 'bg-gray-200'} flex items-center justify-center`}>
                  <svg className="h-24 w-24 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zm-4 7a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="p-6">
                  <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} transition-colors duration-300`}>
                    {member.name}
                  </h3>
                  <p className="text-green-500 font-medium mt-1">{member.role}</p>
                  <p className={`mt-3 text-base ${isDarkMode ? 'text-gray-300' : 'text-gray-500'} transition-colors duration-300`}>
                    {member.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} transition-colors duration-300`}>
      <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme} />

      {/* Hero section */}
      <div className={`${isDarkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'} py-16 transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className={`mt-20 text-4xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'} sm:text-5xl lg:text-7xl transition-colors duration-300`}>
              Meet Our <span className="text-green-500">Team</span>
            </h1>
            <p className={`mt-6 text-xl max-w-3xl mx-auto ${isDarkMode ? 'text-gray-300' : 'text-gray-500'} transition-colors duration-300`}>
              FleetFlow is brought to you by a dedicated team of professors, teaching assistants, and student developers from IIT Hyderabad.
            </p>
          </div>
        </div>
      </div>

      {/* Render each team section */}
      {renderTeamSection("Project Clients", "Faculty members guiding the project", clientMembers)}
      {renderTeamSection("Teaching Assistants", "PhD students providing expertise and guidance", taMembers)}
      {renderTeamSection("Student Developers", "The core development team bringing FleetFlow to life", developerMembers)}

      <Footer />
    </div>
  );
}