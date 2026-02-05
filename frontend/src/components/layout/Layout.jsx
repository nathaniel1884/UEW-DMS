import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import NotificationModal from '../notifications/NotificationModal';

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close sidebar on navigation (mobile)
  useEffect(() => {
    if (isMobile && isSidebarOpen) {
      setIsSidebarOpen(false);
    }
  }, [window.location.pathname]);

  // Toggle sidebar
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Mock notifications
  const notifications = [
    {
      id: 1,
      title: 'Document Approved',
      message: 'Your "Network Security Policy" has been approved by IT Director',
      type: 'success',
      isRead: false,
      createdAt: new Date(Date.now() - 3600000),
      actionUrl: '/documents/123'
    },
    {
      id: 2,
      title: 'Approval Required',
      message: 'New software license needs your review',
      type: 'approval',
      isRead: true,
      createdAt: new Date(Date.now() - 7200000),
      actionUrl: '/documents/456'
    },
    {
      id: 3,
      title: 'Document Shared',
      message: 'admin@uew.edu.gh shared "IT Budget Report" with you',
      type: 'info',
      isRead: false,
      createdAt: new Date(Date.now() - 1800000),
      actionUrl: '/documents/789'
    }
  ];

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`
        ${isMobile ? 'fixed inset-0 z-40' : 'relative'}
        ${isMobile && !isSidebarOpen ? 'hidden' : ''}
      `}>
        {/* Mobile overlay backdrop */}
        {isMobile && isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
        
        {/* Sidebar component */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          isMobile={isMobile}
        />
      </div>

      {/* Main Content Wrapper */}
      <div className={`
        flex-1 flex flex-col
        ${!isMobile && isSidebarOpen ? 'md:ml-64' : 'md:ml-0'}
        transition-all duration-300 ease-in-out
      `}>
        {/* Navbar */}
        <Navbar
          onMenuClick={toggleSidebar}
          onNotificationClick={() => setIsNotificationOpen(true)}
          notificationCount={unreadCount}
          isSidebarOpen={isSidebarOpen}
          isMobile={isMobile}
        />

        {/* Notification Modal */}
        <NotificationModal
          isOpen={isNotificationOpen}
          onClose={() => setIsNotificationOpen(false)}
          notifications={notifications}
          onMarkAsRead={(id) => {
            console.log('Mark notification as read:', id);
          }}
          onClearAll={() => {
            console.log('Clear all notifications');
          }}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-3 px-6 text-center md:text-left">
          <div className="max-w-7xl mx-auto">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} University of Education, Winneba - IT Document Management System
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Layout;