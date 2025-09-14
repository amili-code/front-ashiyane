import React, { useState, useEffect } from "react";
import {
  BellIcon,
  PlusIcon,
  CakeIcon,
  PhoneIcon,
} from "@heroicons/react/24/outline";
import moment from "moment-jalaali";
import api from "../utils/api";
import SmsSenderModal from "../components/modal/sms/smsSenderModal";

const Notifications = () => {
  const [birthdayChildren, setBirthdayChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChild, setSelectedChild] = useState(null);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);

  // تابع بررسی تولد امروز
  const isTodayBirthday = (birthdate) => {
    try {
      // تبدیل تاریخ شمسی به میلادی با استفاده از moment-jalaali
      const persianMoment = moment(birthdate, "jYYYY/jMM/jDD");
      const gregorianMoment = persianMoment.clone().format("YYYY-MM-DD");

      // تاریخ امروز
      const today = moment().format("YYYY-MM-DD");

      // مقایسه فقط ماه و روز (بدون سال)
      const todayMonthDay = moment(today).format("MM-DD");
      const birthdayMonthDay = moment(gregorianMoment).format("MM-DD");

      return todayMonthDay === birthdayMonthDay;
    } catch (error) {
      console.error("خطا در تبدیل تاریخ:", error);
      return false;
    }
  };

  // دریافت لیست کودکان
  useEffect(() => {
    const fetchChildren = async () => {
      try {
        setLoading(true);
        const response = await api.get("/children");
        const childrenData = response.data;

        // فیلتر کردن کودکان با تولد امروز
        const todayBirthdayChildren = childrenData.filter((child) =>
          isTodayBirthday(child.birthdate)
        );
        setBirthdayChildren(todayBirthdayChildren);
      } catch (error) {
        console.error("خطا در دریافت لیست کودکان:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchChildren();
  }, []);

  const handleSendSms = (child) => {
    setSelectedChild(child);
    setIsSmsModalOpen(true);
  };

  const handleSmsSuccess = () => {
    // می‌توانید در اینجا عملیات اضافی انجام دهید
    console.log("پیامک با موفقیت ارسال شد");
  };

  // تابع دریافت URL تصویر با fallback
  const getImageUrl = (filename) => {
    if (!filename) return null;
    const justFilename = filename.split("/").pop();
    return `http://localhost:5001/children/image/${justFilename}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">
              مدیریت اعلانات
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 mt-2">
              ارسال و مدیریت اعلانات سیستم
            </p>
          </div>
          <button className="animated-gradient-btn text-white px-6 py-3 rounded-lg flex items-center space-x-2 space-x-reverse">
            <PlusIcon className="h-5 w-5" />
            <span>ارسال اعلان</span>
          </button>
        </div>
      </div>

      {/* بخش کودکان با تولد امروز */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center space-x-3 space-x-reverse mb-6">
          <div className="p-2 bg-pink-100 dark:bg-pink-900 rounded-lg">
            <CakeIcon className="h-6 w-6 text-pink-600 dark:text-pink-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">
              تولدهای امروز
            </h2>
            <p className="text-sm text-gray-600 dark:text-slate-300">
              کودکانی که امروز تولدشان است
            </p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto"></div>
            <p className="text-gray-500 dark:text-slate-400 mt-2">
              در حال بارگذاری...
            </p>
          </div>
        ) : birthdayChildren.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {birthdayChildren.map((child) => (
              <div
                key={child.id}
                className="bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 border border-pink-200 dark:border-pink-700 rounded-xl p-4 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start space-x-4 space-x-reverse">
                  <div className="flex-shrink-0">
                    <div className="relative w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center shadow overflow-hidden">
                      {child.image ? (
                        <img
                          src={getImageUrl(child.image)}
                          alt={`${child.firstName} ${child.lastName}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const sibling = e.currentTarget.nextElementSibling;
                            if (sibling) sibling.classList.remove("hidden");
                          }}
                        />
                      ) : null}
                      <span
                        className={`${
                          child.image ? "hidden" : ""
                        } absolute text-white font-medium text-lg`}
                      >
                        {child.firstName?.charAt(0) || "🎂"}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 truncate">
                      {child.firstName} {child.lastName}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-slate-300">
                      {child.age} ساله - {child.gender}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                      تولد: {child.birthdate}
                    </p>
                    <div className="mt-3">
                      <button
                        onClick={() => handleSendSms(child)}
                        className="inline-flex items-center space-x-2 space-x-reverse px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        <PhoneIcon className="h-4 w-4" />
                        <span>ارسال پیامک تبریک</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <CakeIcon className="h-16 w-16 text-gray-400 dark:text-slate-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">
              هیچ تولدی امروز نیست
            </h3>
            <p className="text-gray-500 dark:text-slate-400">
              امروز هیچ کودکی تولد ندارد
            </p>
          </div>
        )}
      </div>

      {/* بخش اعلانات عمومی */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="text-center py-12">
          <BellIcon className="h-16 w-16 text-gray-400 dark:text-slate-500 mx-auto mb-4" />
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">
            اعلانات عمومی
          </h3>
          <p className="text-sm sm:text-base text-gray-500 dark:text-slate-400">
            در این بخش می‌توانید اعلانات عمومی سیستم را مدیریت کنید
          </p>
        </div>
      </div>

      {/* مودال ارسال پیامک */}
      <SmsSenderModal
        isOpen={isSmsModalOpen}
        onClose={() => setIsSmsModalOpen(false)}
        child={selectedChild}
        onSuccess={handleSmsSuccess}
      />
    </div>
  );
};

export default Notifications;
