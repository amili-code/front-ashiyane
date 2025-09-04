import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  HomeIcon,
  UserGroupIcon,
  ChartBarIcon,
  CogIcon,
  DocumentTextIcon,
  ShoppingBagIcon,
  BellIcon,
  ShieldCheckIcon,
  XMarkIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';

const Sidebar = ({ isOpen, onClose }) => {
  const menuItems = [
    {
      name: 'داشبورد',
      path: '/admin',
      icon: HomeIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      name: 'بچه ها',
      path: '/admin/users',
      icon: AcademicCapIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      name: 'آمار و گزارشات',
      path: '/admin/analytics',
      icon: ChartBarIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      name: 'محصولات',
      path: '/admin/products',
      icon: ShoppingBagIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      name: 'محتوا',
      path: '/admin/content',
      icon: DocumentTextIcon,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    },
    {
      name: 'اعلانات',
      path: '/admin/notifications',
      icon: BellIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      name: 'امنیت',
      path: '/admin/security',
      icon: ShieldCheckIcon,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50'
    },
    {
      name: 'تنظیمات',
      path: '/admin/settings',
      icon: CogIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    }
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed right-0 top-0 h-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-l border-gray-200/50 dark:border-white/10 z-50
        transition-all duration-300 ease-in-out shadow-xl flex flex-col
        ${isOpen ? 'translate-x-0' : 'translate-x-full'} w-64
      `}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200/50 dark:border-white/10 flex-shrink-0">
          <div className="flex items-center justify-between">
            {isOpen && (
              <div className="flex items-center space-x-3 space-x-reverse">
                <div className="animated-gradient-btn w-8 h-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-sm">A</span>
                </div>
                <h2 className="text-lg font-bold text-gray-800 dark:text-slate-100">آشیانه کودک</h2>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/40 dark:hover:bg-white/10 transition-colors duration-200"
            >
              <XMarkIcon className="h-5 w-5 text-gray-500 dark:text-slate-300" />
            </button>
          </div>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 custom-scrollbar">
          <nav className="p-4 space-y-2">
            {menuItems.map((item, index) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                className={({ isActive }) => `
                  animated-border-item relative flex items-center space-x-3 space-x-reverse p-3 rounded-lg transition-all duration-200
                  hover:scale-105 hover:shadow-md group
                  ${isActive 
                    ? 'active bg-gradient-to-r from-primary-500 to-secondary-500 shadow-lg text-white' 
                    : 'text-gray-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10'
                  }
                  ${!isOpen ? 'justify-center' : ''}
                `}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`icon-container p-2 rounded-lg transition-all duration-200
                  ${isOpen ? 'group-hover:scale-110' : ''}
                `}>
                  <item.icon className="h-5 w-5" />
                </div>
                
                {isOpen && (
                  <span className="text-content font-medium animate-slide-in-right">
                    {item.name}
                  </span>
                )}
                
                {!isOpen && (
                  <div className="absolute right-16 bg-gray-800 text-white text-sm px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                    {item.name}
                  </div>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Sticky Footer */}
        {isOpen && (
          <div className="flex-shrink-0 p-4 border-t border-gray-200/50 dark:border-white/10 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
            <div className="bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-white/5 dark:to-white/10 rounded-lg p-4 border border-primary-200/60 dark:border-white/10 shadow-lg">
              <div className="flex items-center space-x-3 space-x-reverse">
                <div className="animated-gradient-btn w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold">A</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-slate-100">نسخه 1.0.0</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">پنل مدیریت</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
