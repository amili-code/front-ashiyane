import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header/Header';
import Sidebar from '../components/Sidebar/Sidebar';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // تابع برای دریافت وضعیت اولیه از localStorage
  const getInitialSidebarState = () => {
    if (typeof window === 'undefined') return false;
    
    const saved = localStorage.getItem('sidebarOpen');
    if (saved !== null) {
      return saved === 'true';
    }
    
    // وضعیت پیش‌فرض برای دستگاه‌های مختلف
    const isDesktop = window.innerWidth >= 1024;
    return isDesktop; // روی دسکتاپ پیش‌فرض باز باشد
  };

  useEffect(() => {
    setIsMounted(true);
    setSidebarOpen(getInitialSidebarState());
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    
    localStorage.setItem('sidebarOpen', sidebarOpen.toString());
  }, [sidebarOpen, isMounted]);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  // مدیریت responsive - بستن سایدبار روی موبایل هنگام تغییر سایز
  useEffect(() => {
    if (!isMounted) return;

    const handleResize = () => {
      const isMobile = window.innerWidth < 1024;
      if (isMobile && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarOpen, isMounted]);

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950">
        <div className="transition-all duration-300">
          <main className="p-4 sm:p-5 md:p-6 lg:p-8">
            <div className="animate-fade-in">
              {/* Loading content */}
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:mr-64' : 'mr-0'}`}>
        <Header onMenuClick={toggleSidebar} />
        
        <main className="p-4 sm:p-5 md:p-6 lg:p-8">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;