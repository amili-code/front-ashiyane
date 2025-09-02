import React from 'react';
import { ChartBarIcon, ArrowTrendingUpIcon, EyeIcon } from '@heroicons/react/24/outline';

const Analytics = () => {
  const metrics = [
    { name: 'بازدید کل', value: '125,430', change: '+12%', icon: EyeIcon, color: 'text-blue-600' },
    { name: 'نرخ تبدیل', value: '3.2%', change: '+5%', icon: ArrowTrendingUpIcon, color: 'text-green-600' },
    { name: 'درآمد', value: '2,450,000', change: '+8%', icon: ChartBarIcon, color: 'text-purple-600' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">آمار و گزارشات</h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 mt-2">تحلیل و بررسی عملکرد سیستم</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {metrics.map((metric, index) => (
          <div key={metric.name} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6 card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-slate-300">{metric.name}</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-slate-100 mt-2">{metric.value}</p>
                <p className="text-xs sm:text-sm text-green-600 dark:text-green-400 mt-1">{metric.change}</p>
              </div>
              <metric.icon className={`h-8 w-8 ${metric.color}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">نمودارهای تحلیلی</h3>
        <div className="h-64 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-700/50 dark:to-slate-600/50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <ChartBarIcon className="h-16 w-16 text-gray-400 dark:text-slate-500 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-slate-400">نمودارهای تحلیلی در اینجا نمایش داده می‌شود</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
