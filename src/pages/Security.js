import React from 'react';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';

const Security = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">امنیت سیستم</h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 mt-2">مدیریت امنیت و دسترسی‌ها</p>
          </div>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="text-center py-12">
          <ShieldCheckIcon className="h-16 w-16 text-gray-400 dark:text-slate-500 mx-auto mb-4" />
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">امنیت سیستم</h3>
          <p className="text-sm sm:text-base text-gray-500 dark:text-slate-400">در این بخش می‌توانید تنظیمات امنیتی سیستم را مدیریت کنید</p>
        </div>
      </div>
    </div>
  );
};

export default Security;
