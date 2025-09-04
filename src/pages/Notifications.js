import React from 'react';
import { BellIcon, PlusIcon } from '@heroicons/react/24/outline';

const Notifications = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">مدیریت اعلانات</h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 mt-2">ارسال و مدیریت اعلانات سیستم</p>
          </div>
          <button className="animated-gradient-btn text-white px-6 py-3 rounded-lg flex items-center space-x-2 space-x-reverse">
            <PlusIcon className="h-5 w-5" />
            <span>ارسال اعلان</span>
          </button>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="text-center py-12">
          <BellIcon className="h-16 w-16 text-gray-400 dark:text-slate-500 mx-auto mb-4" />
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">مدیریت اعلانات</h3>
          <p className="text-sm sm:text-base text-gray-500 dark:text-slate-400">در این بخش می‌توانید اعلانات سیستم را مدیریت کنید</p>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
