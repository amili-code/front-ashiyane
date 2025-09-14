import React, { useEffect, useMemo, useState } from "react";
import {
  MagnifyingGlassIcon,
  CreditCardIcon,
  BanknotesIcon,
} from "@heroicons/react/24/outline";
import api from "../utils/api";
import PeymentEditModal from "../components/modal/peyment/peymentEditModal";

const Content = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [trackingSearch, setTrackingSearch] = useState("");
  const [paymentTypeFilter, setPaymentTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dueDateFilter, setDueDateFilter] = useState("today");
  const [customDate, setCustomDate] = useState("");
  const [sort, setSort] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/rel/child-peyment");
      setItems(res.data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching payments:", err);
      setError("خطا در دریافت اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getTodayJalaliYmd = () => {
    try {
      const fmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      const parts = fmt.formatToParts(new Date());
      const year = parts.find((p) => p.type === "year")?.value || "";
      const month = parts.find((p) => p.type === "month")?.value || "";
      const day = parts.find((p) => p.type === "day")?.value || "";
      return `${year}/${month}/${day}`;
    } catch {
      return "";
    }
  };

  const formatCurrency = (amount) => {
    if (amount == null) return "-";
    try {
      return `${Number(amount).toLocaleString("fa-IR")} تومان`;
    } catch {
      return `${amount} تومان`;
    }
  };

  const getImageUrl = (filename) => {
    if (!filename) return "/default-avatar.png";
    const justFilename = String(filename).split("/").pop();
    return `http://localhost:5001/children/image/${justFilename}`;
  };

  const getPaymentPurpose = (item) => {
    if (item.childGrade) {
      return `پرداخت جهت ثبت‌نام در مقطع ${item.childGrade.grade}`;
    } else if (item.motaghayerat) {
      return `جهت ${item.motaghayerat.title}`;
    }
    return item.title || "-";
  };

  const filtered = useMemo(() => {
    let list = items || [];

    const term = (search || "").trim().toLowerCase();
    if (term) {
      list = list.filter((it) => {
        const fn = (it.child?.firstName || "").toLowerCase();
        const ln = (it.child?.lastName || "").toLowerCase();
        const full = `${fn} ${ln}`.trim();
        return fn.includes(term) || ln.includes(term) || full.includes(term);
      });
    }

    const trackingTerm = (trackingSearch || "").trim().toLowerCase();
    if (trackingTerm) {
      list = list.filter((it) =>
        (it.trackingNumber || "").toLowerCase().includes(trackingTerm)
      );
    }

    if (paymentTypeFilter !== "all") {
      list = list.filter((it) => it.paymentType === paymentTypeFilter);
    }

    if (statusFilter !== "all") {
      list = list.filter((it) => it.status === statusFilter);
    }

    if (dueDateFilter === "today") {
      const today = getTodayJalaliYmd();
      list = list.filter((it) => it.dueDate === today);
    } else if (dueDateFilter === "custom" && customDate) {
      list = list.filter((it) => it.dueDate === customDate);
    }

    list = list.slice().sort((a, b) => {
      const da = new Date(a.createdAt).getTime();
      const db = new Date(b.createdAt).getTime();
      return sort === "newest" ? db - da : da - db;
    });

    return list;
  }, [
    items,
    search,
    trackingSearch,
    paymentTypeFilter,
    statusFilter,
    dueDateFilter,
    customDate,
    sort,
  ]);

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

  // ریست کردن صفحه هنگام تغییر فیلتر
  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    trackingSearch,
    paymentTypeFilter,
    statusFilter,
    dueDateFilter,
    customDate,
    sort,
  ]);

  // تابع باز کردن مودال ویرایش
  const handleEditPayment = (payment) => {
    setSelectedPayment(payment);
    setIsEditModalOpen(true);
  };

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
      <div className="flex items-center justify-center space-x-2 space-x-reverse mt-6 px-4 sm:px-6">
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

  return (
    <div className="space-y-6">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10">
        <div className="px-4 sm:px-6 pt-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full lg:w-auto">
              <div className="relative w-full sm:w-80">
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جستجو بر اساس نام کودک..."
                  className="w-full pr-10 pl-3 py-2 rounded-lg border bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100 border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500"
                />
              </div>
              <div className="relative w-full sm:w-80">
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-slate-400" />
                <input
                  type="text"
                  value={trackingSearch}
                  onChange={(e) => setTrackingSearch(e.target.value)}
                  placeholder="جستجو بر اساس شماره پیگیری..."
                  className="w-full pr-10 pl-3 py-2 rounded-lg border bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100 border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={paymentTypeFilter}
                onChange={(e) => setPaymentTypeFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="all">همه انواع</option>
                <option value="نقدی">نقدی</option>
                <option value="چک">چک</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="برداشت شده">برداشت شده</option>
                <option value="در انتظار برداشت">در انتظار برداشت</option>
                <option value="پرداخت نشده">پرداخت نشده</option>
              </select>
              <select
                value={dueDateFilter}
                onChange={(e) => setDueDateFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="all">همه تاریخ‌ها</option>
                <option value="today">امروز</option>
                <option value="custom">تاریخ خاص</option>
              </select>
              {dueDateFilter === "custom" && (
                <input
                  type="text"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  placeholder="1404/01/01"
                  className="px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100"
                />
              )}
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="newest">جدیدترین</option>
                <option value="oldest">قدیمی‌ترین</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="flex justify-center items-center h-48">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
            </div>
          ) : error ? (
            <div className="px-4 sm:px-6 pb-6">
              <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded relative">
                {error}
                <button
                  onClick={fetchData}
                  className="mt-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                >
                  تلاش مجدد
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full">
                <thead className="bg-gray-50/80 dark:bg-slate-700/50">
                  <tr>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      کودک
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      عنوان پرداخت
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      مبلغ
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      نوع پرداخت
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      تاریخ پرداخت
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      تاریخ سررسید
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      وضعیت
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      شماره پیگیری
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white/50 dark:bg-slate-800/50 divide-y divide-gray-200 dark:divide-white/10">
                  {getCurrentItems(filtered).map((row, index) => {
                    // تعیین رنگ ردیف بر اساس وضعیت
                    const getRowColorClass = (status) => {
                      if (status === "برداشت شده") {
                        return "bg-green-50 dark:bg-green-900/10 hover:bg-green-100 dark:hover:bg-green-900/20";
                      } else if (status === "در انتظار برداشت") {
                        return "bg-yellow-50 dark:bg-yellow-900/10 hover:bg-yellow-100 dark:hover:bg-yellow-900/20";
                      } else if (status === "پرداخت نشده") {
                        return "bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20";
                      }
                      return "hover:bg-gray-50 dark:hover:bg-white/5";
                    };

                    // تعیین نمایش دکمه عملیات
                    const shouldShowActionButton = row.status !== "برداشت شده";

                    return (
                      <tr
                        key={row.id}
                        className={`${getRowColorClass(
                          row.status
                        )} transition-colors duration-200`}
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2 sm:space-x-3 space-x-reverse">
                            <div className="relative w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow overflow-hidden">
                              <img
                                src={getImageUrl(row.child?.image)}
                                alt={row.child?.firstName}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                              <span className="hidden absolute text-white font-medium text-xs sm:text-sm">
                                {row.child?.firstName?.charAt(0) || "U"}
                              </span>
                            </div>
                            <div>
                              <div className="text-xs sm:text-sm font-medium text-gray-900 dark:text-slate-100 mx-2">
                                {row.child?.firstName} {row.child?.lastName}
                              </div>
                              <div className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mx-2">
                                {row.child?.fatherPhone}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-200">
                          <div
                            className="max-w-xs truncate"
                            title={getPaymentPurpose(row)}
                          >
                            {getPaymentPurpose(row)}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-200">
                          {formatCurrency(row.amount)}
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${
                              row.paymentType === "نقدی"
                                ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                                : "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
                            }`}
                          >
                            {row.paymentType === "نقدی" ? (
                              <BanknotesIcon className="h-3 w-3" />
                            ) : (
                              <CreditCardIcon className="h-3 w-3" />
                            )}
                            {row.paymentType}
                          </span>
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-200">
                          <div>
                            <div>{row.paymentDate}</div>
                            {row.paymentTime && (
                              <div className="text-xs text-gray-500 dark:text-slate-400">
                                {row.paymentTime}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-200">
                          {row.dueDate}
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              row.status === "برداشت شده"
                                ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300"
                                : row.status === "در انتظار برداشت"
                                ? "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300"
                                : "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-200">
                          {row.trackingNumber || "-"}
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2 space-x-reverse">
                            {shouldShowActionButton && (
                              <button
                                onClick={() => handleEditPayment(row)}
                                className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900 transition-colors duration-200"
                                title="ویرایش پرداخت"
                              >
                                <CreditCardIcon className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="px-4 sm:px-6 py-10 text-center text-gray-500 dark:text-slate-400">
                  موردی برای نمایش وجود ندارد.
                </div>
              )}
              <Pagination
                currentPage={currentPage}
                totalPages={getTotalPages(filtered)}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>

      {/* مودال ویرایش پرداخت */}
      {isEditModalOpen && selectedPayment && (
        <PeymentEditModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedPayment(null);
          }}
          payment={selectedPayment}
          onSaved={fetchData}
        />
      )}
    </div>
  );
};

export default Content;
