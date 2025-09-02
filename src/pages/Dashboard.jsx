import React from 'react';
import { 
  UserGroupIcon, 
  ChartBarIcon, 
  ShoppingBagIcon, 
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const stats = [
    {
      name: 'کل کاربران',
      value: '12,345',
      change: '+12%',
      changeType: 'increase',
      icon: UserGroupIcon,
      color: 'bg-blue-500',
      bgGradient: 'from-blue-500 to-blue-600'
    },
    {
      name: 'فروش امروز',
      value: '2,450,000',
      change: '+8%',
      changeType: 'increase',
      icon: CurrencyDollarIcon,
      color: 'bg-green-500',
      bgGradient: 'from-green-500 to-green-600'
    },
    {
      name: 'محصولات',
      value: '1,234',
      change: '-2%',
      changeType: 'decrease',
      icon: ShoppingBagIcon,
      color: 'bg-purple-500',
      bgGradient: 'from-purple-500 to-purple-600'
    },
    {
      name: 'نرخ تبدیل',
      value: '3.2%',
      change: '+5%',
      changeType: 'increase',
      icon: ChartBarIcon,
      color: 'bg-orange-500',
      bgGradient: 'from-orange-500 to-orange-600'
    }
  ];

  const recentActivities = [
    { id: 1, user: 'علی احمدی', action: 'ثبت نام کرد', time: '5 دقیقه پیش', type: 'user' },
    { id: 2, user: 'سارا محمدی', action: 'خرید انجام داد', time: '12 دقیقه پیش', type: 'purchase' },
    { id: 3, user: 'محمد رضایی', action: 'نظر گذاشت', time: '18 دقیقه پیش', type: 'comment' },
    { id: 4, user: 'فاطمه کریمی', action: 'ثبت نام کرد', time: '25 دقیقه پیش', type: 'user' },
    { id: 5, user: 'حسن نوری', action: 'خرید انجام داد', time: '32 دقیقه پیش', type: 'purchase' }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">داشبورد</h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 mt-2">خوش آمدید! اینجا می‌توانید آمار کلی سیستم را مشاهده کنید.</p>
          </div>
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="text-right">
              <p className="text-sm text-gray-500 dark:text-slate-400">امروز</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                {new Date().toLocaleDateString('fa-IR')}
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">
                {new Date().getDate()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div 
            key={stat.name}
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6 card-hover"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-slate-300">{stat.name}</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-slate-100 mt-2">{stat.value}</p>
                <div className="flex items-center mt-2">
                  {stat.changeType === 'increase' ? (
                    <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 ml-1" />
                  ) : (
                    <ArrowTrendingDownIcon className="h-4 w-4 text-red-500 ml-1" />
                  )}
                  <span className={`text-xs sm:text-sm font-medium ${
                    stat.changeType === 'increase' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {stat.change}
                  </span>
                  <span className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mr-1">نسبت به ماه قبل</span>
                </div>
              </div>
              <div className={`w-12 h-12 bg-gradient-to-r ${stat.bgGradient} rounded-lg flex items-center justify-center shadow-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts and Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart Placeholder */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">نمودار فروش</h3>
          <div className="h-64 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-700/50 dark:to-slate-600/50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <ChartBarIcon className="h-16 w-16 text-gray-400 dark:text-slate-500 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-slate-400">نمودار فروش در اینجا نمایش داده می‌شود</p>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">فعالیت‌های اخیر</h3>
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div 
                key={activity.id}
                className="flex items-center space-x-3 space-x-reverse p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors duration-200"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  activity.type === 'user' ? 'bg-blue-100 dark:bg-blue-900/30' :
                  activity.type === 'purchase' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-purple-100 dark:bg-purple-900/30'
                }`}>
                  <span className={`text-xs font-medium ${
                    activity.type === 'user' ? 'text-blue-600 dark:text-blue-400' :
                    activity.type === 'purchase' ? 'text-green-600 dark:text-green-400' : 'text-purple-600 dark:text-purple-400'
                  }`}>
                    {activity.user.charAt(0)}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{activity.user}</p>
                  <p className="text-sm text-gray-600 dark:text-slate-300">{activity.action}</p>
                </div>
                <span className="text-xs text-gray-500 dark:text-slate-400">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
