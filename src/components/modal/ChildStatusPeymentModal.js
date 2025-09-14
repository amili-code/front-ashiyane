import React, { useState, useEffect } from "react";
import {
  XMarkIcon,
  UserIcon,
  CreditCardIcon,
  CurrencyDollarIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import api from "../../utils/api";
import SmsChildPeymentModal from "./sms/smsChildPeymentModal";

const ChildStatusPeymentModal = ({ isOpen, onClose, childId }) => {
  const [activeTab, setActiveTab] = useState("payments");
  const [childData, setChildData] = useState(null);
  const [childGradle, setChildGradle] = useState([]);
  const [childMoteghayer, setChildMoteghayer] = useState([]);
  const [childPeyment, setChildPeyment] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchChildData = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/rel/child/${childId}`);
      const data = response.data;

      setChildData(data.childData);
      setChildGradle(data.childGradle || []);
      setChildMoteghayer(data.childMoteghayer || []);
      setChildPeyment(data.childPeyment || []);
    } catch (error) {
      console.error("خطا در دریافت اطلاعات کودک:", error);
    } finally {
      setLoading(false);
    }
  }, [childId]);

  // دریافت اطلاعات کودک
  useEffect(() => {
    if (isOpen && childId) {
      fetchChildData();
    }
  }, [isOpen, childId, fetchChildData]);

  // تابع دریافت URL تصویر
  const getImageUrl = (filename) => {
    if (!filename) return null;
    const justFilename = filename.split("/").pop();
    return `http://localhost:5001/children/image/${justFilename}`;
  };

  // فرمت کردن مبلغ
  const formatCurrency = (amount) => {
    if (amount == null) return "-";
    try {
      return `${Number(amount).toLocaleString("fa-IR")} تومان`;
    } catch {
      return `${amount} تومان`;
    }
  };

  // فرمت کردن تاریخ
  const formatPersianDateTime = (date, time) => {
    try {
      if (!date) return "-";
      const timeStr = time ? ` - ${time}` : "";
      return `${date}${timeStr}`;
    } catch {
      return date || "-";
    }
  };

  // مرتب‌سازی بر اساس جدیدترین
  const sortByNewest = (array) => {
    return [...array].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  };

  // تابع‌های پیجینیشن
  const getCurrentItems = (array) => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return array.slice(startIndex, endIndex);
  };

  const getTotalPages = (array) => {
    return Math.ceil(array.length / itemsPerPage);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // ریست کردن صفحه هنگام تغییر تب
  React.useEffect(() => {
    setCurrentPage(1);
  }, [activeTab]);

  // کامپوننت پیجینیشن
  const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;

    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return (
      <div className="flex items-center justify-center space-x-2 space-x-reverse mt-6">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-slate-700"
        >
          قبلی
        </button>

        {startPage > 1 && (
          <>
            <button
              onClick={() => onPageChange(1)}
              className="px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700"
            >
              1
            </button>
            {startPage > 2 && <span className="px-2">...</span>}
          </>
        )}

        {pages.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`px-3 py-2 text-sm border rounded-lg ${
              page === currentPage
                ? "bg-blue-600 text-white border-blue-600"
                : "border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700"
            }`}
          >
            {page}
          </button>
        ))}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="px-2">...</span>}
            <button
              onClick={() => onPageChange(totalPages)}
              className="px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700"
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-slate-700"
        >
          بعدی
        </button>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-600 scrollbar-track-gray-100 dark:scrollbar-track-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <UserIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-slate-100">
                وضعیت پرداخت‌ها
              </h3>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                {childData?.firstName} {childData?.lastName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <XMarkIcon className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* اطلاعات کودک */}
        {childData && (
          <div className="p-6 border-b border-gray-200 dark:border-slate-700">
            <div className="flex items-center space-x-4 space-x-reverse">
              <div className="relative w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow overflow-hidden">
                {childData.image ? (
                  <img
                    src={getImageUrl(childData.image)}
                    alt={`${childData.firstName} ${childData.lastName}`}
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
                    childData.image ? "hidden" : ""
                  } absolute text-white font-medium text-lg`}
                >
                  {childData.firstName?.charAt(0) || "U"}
                </span>
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                  {childData.firstName} {childData.lastName}
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-slate-400">
                      سن:
                    </span>
                    <span className="mr-2 text-gray-900 dark:text-slate-100">
                      {childData.age} سال
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-slate-400">
                      جنسیت:
                    </span>
                    <span className="mr-2 text-gray-900 dark:text-slate-100">
                      {childData.gender}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-slate-400">
                      تلفن پدر:
                    </span>
                    <span className="mr-2 text-gray-900 dark:text-slate-100">
                      {childData.fatherPhone}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-slate-400">
                      تلفن مادر:
                    </span>
                    <span className="mr-2 text-gray-900 dark:text-slate-100">
                      {childData.motherPhone}
                    </span>
                  </div>
                </div>
                {childData.description && (
                  <p className="text-sm text-gray-600 dark:text-slate-300 mt-2">
                    {childData.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* تب‌ها */}
        <div className="border-b border-gray-200 dark:border-slate-700">
          <nav className="flex space-x-8 space-x-reverse px-6">
            {[
              {
                key: "payments",
                label: "پرداخت‌ها",
                icon: CreditCardIcon,
                count: childPeyment.length,
              },
              {
                key: "moteghayer",
                label: "هزینه‌های جانبی",
                icon: CurrencyDollarIcon,
                count: childMoteghayer.length,
              },
              {
                key: "gradle",
                label: "شهریه",
                icon: UserIcon,
                count: childGradle.length,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center space-x-2 space-x-reverse py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    isActive
                      ? "border-blue-500 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                  <span className="bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 px-2 py-1 rounded-full text-xs">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* محتوای تب‌ها */}
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              {/* تب پرداخت‌ها */}
              {activeTab === "payments" && (
                <div className="space-y-4">
                  {getCurrentItems(sortByNewest(childPeyment)).map(
                    (payment) => (
                      <div
                        key={payment.id}
                        className="bg-gray-50 dark:bg-slate-700/50 rounded-lg p-4 border border-gray-200 dark:border-slate-600"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-slate-100">
                              {payment.title}
                            </h4>
                            <p className="text-sm text-gray-500 dark:text-slate-400">
                              {formatPersianDateTime(
                                payment.paymentDate,
                                payment.paymentTime
                              )}
                            </p>
                          </div>
                          <div className="text-left">
                            <p className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                              {formatCurrency(payment.amount)}
                            </p>
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                payment.status === "برداشت شده"
                                  ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                                  : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300"
                              }`}
                            >
                              {payment.status}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500 dark:text-slate-400">
                              نوع پرداخت:
                            </span>
                            <span className="mr-2 text-gray-900 dark:text-slate-100">
                              {payment.paymentType}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 dark:text-slate-400">
                              تاریخ سررسید:
                            </span>
                            <span className="mr-2 text-gray-900 dark:text-slate-100">
                              {payment.dueDate}
                            </span>
                          </div>
                          {payment.trackingNumber && (
                            <div>
                              <span className="text-gray-500 dark:text-slate-400">
                                شماره پیگیری:
                              </span>
                              <span className="mr-2 text-gray-900 dark:text-slate-100">
                                {payment.trackingNumber}
                              </span>
                            </div>
                          )}
                          {payment.description && (
                            <div>
                              <span className="text-gray-500 dark:text-slate-400">
                                توضیحات:
                              </span>
                              <span className="mr-2 text-gray-900 dark:text-slate-100">
                                {payment.description}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  )}
                  {childPeyment.length === 0 && (
                    <div className="text-center py-8 text-gray-500 dark:text-slate-400">
                      هیچ پرداختی ثبت نشده است
                    </div>
                  )}
                  <Pagination
                    currentPage={currentPage}
                    totalPages={getTotalPages(childPeyment)}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}

              {/* تب هزینه‌های جانبی */}
              {activeTab === "moteghayer" && (
                <div className="space-y-4">
                  {getCurrentItems(sortByNewest(childMoteghayer)).map(
                    (moteghayer) => (
                      <div
                        key={moteghayer.id}
                        className="bg-gray-50 dark:bg-slate-700/50 rounded-lg p-4 border border-gray-200 dark:border-slate-600"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-slate-100">
                              {moteghayer.title}
                            </h4>
                            <p className="text-sm text-gray-500 dark:text-slate-400">
                              {formatPersianDateTime(moteghayer.createdAt)}
                            </p>
                          </div>
                          <div className="text-left">
                            <p className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                              {formatCurrency(moteghayer.remainingAmount)}
                            </p>
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                Number(moteghayer.remainingAmount) > 0
                                  ? "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300"
                                  : "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                              }`}
                            >
                              {Number(moteghayer.remainingAmount) > 0
                                ? "پرداخت نشده"
                                : "پرداخت شده"}
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                  {childMoteghayer.length === 0 && (
                    <div className="text-center py-8 text-gray-500 dark:text-slate-400">
                      هیچ هزینه جانبی ثبت نشده است
                    </div>
                  )}
                  {childMoteghayer.length > 0 && (
                    <div className="flex justify-end mt-4">
                      <button
                        onClick={() => setIsSmsModalOpen(true)}
                        className="inline-flex items-center space-x-2 space-x-reverse px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                      >
                        <ChatBubbleLeftRightIcon className="h-4 w-4" />
                        <span>ارسال پیامک هزینه‌های جانبی</span>
                      </button>
                    </div>
                  )}
                  <Pagination
                    currentPage={currentPage}
                    totalPages={getTotalPages(childMoteghayer)}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}

              {/* تب شهریه */}
              {activeTab === "gradle" && (
                <div className="space-y-4">
                  {getCurrentItems(sortByNewest(childGradle)).map((gradle) => (
                    <div
                      key={gradle.id}
                      className="bg-gray-50 dark:bg-slate-700/50 rounded-lg p-4 border border-gray-200 dark:border-slate-600"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-slate-100">
                            مقطع: {gradle.grade}
                          </h4>
                          <p className="text-sm text-gray-500 dark:text-slate-400">
                            از {gradle.registerDate} تا {gradle.endDate}
                          </p>
                        </div>
                        <div className="text-left">
                          <p className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                            {formatCurrency(gradle.remainingAmount)}
                          </p>
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              Number(gradle.remainingAmount) > 0
                                ? "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300"
                                : "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                            }`}
                          >
                            {Number(gradle.remainingAmount) > 0
                              ? "پرداخت نشده"
                              : "پرداخت شده"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {childGradle.length === 0 && (
                    <div className="text-center py-8 text-gray-500 dark:text-slate-400">
                      هیچ شهریه‌ای ثبت نشده است
                    </div>
                  )}
                  {childGradle.length > 0 && (
                    <div className="flex justify-end mt-4">
                      <button
                        onClick={() => setIsSmsModalOpen(true)}
                        className="inline-flex items-center space-x-2 space-x-reverse px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                      >
                        <ChatBubbleLeftRightIcon className="h-4 w-4" />
                        <span>ارسال پیامک شهریه</span>
                      </button>
                    </div>
                  )}
                  <Pagination
                    currentPage={currentPage}
                    totalPages={getTotalPages(childGradle)}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          )}
        </div>

        {/* مودال پیامک */}
        <SmsChildPeymentModal
          isOpen={isSmsModalOpen}
          onClose={() => setIsSmsModalOpen(false)}
          childData={childData}
          childGradle={childGradle}
          childMoteghayer={childMoteghayer}
          activeTab={activeTab}
        />
      </div>
    </div>
  );
};

export default ChildStatusPeymentModal;
