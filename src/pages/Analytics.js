import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  EyeIcon,
  CreditCardIcon,
  PencilIcon,
  PlusCircleIcon,
  MagnifyingGlassIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import api from "../utils/api";
import EditChildGradleModal from "../components/modal/child-gradle/editChildGradleModal";
import AddChildGradleModal from "../components/modal/child-gradle/addChildGradleModal";
import PeymentChildGradleModal from "../components/modal/child-gradle/peymentChildGradleModal";
import SmsAmountSenderModal from "../components/modal/sms/smsAmountSenderModal";

const Analytics = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all"); // all | active | ended | debt
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [smsOpen, setSmsOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [tableSearch, setTableSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/rel/child-gradle");
      setItems(res.data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching analytics list:", err);
      setError("خطا در دریافت اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (amount) => {
    if (amount == null) return "-";
    try {
      if (amount === 0) return "تسویه کامل";
      return `${Number(amount).toLocaleString("fa-IR")} تومان مانده`;
    } catch {
      return `${amount} تومان`;
    }
  };

  const getImageUrl = (filename) => {
    if (!filename) return "/default-avatar.png";
    const justFilename = filename.split("/").pop();
    return `http://localhost:5001/children/image/${justFilename}`;
  };

  // reserved for potential ISO date comparison if backend changes
  // const now = useMemo(() => new Date(), []);

  const getTodayJalaliYmd = useCallback(() => {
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
      return `${year}/${month}/${day}`; // 1403/01/01
    } catch {
      return "";
    }
  }, []);

  const ymdToNumber = (ymd) => {
    if (!ymd) return 0;
    const digits = ymd.replaceAll("/", "");
    const num = Number(digits);
    return isNaN(num) ? 0 : num;
  };

  const withStatus = useMemo(() => {
    const today = getTodayJalaliYmd();
    const todayNum = ymdToNumber(today);
    return (items || []).map((it) => {
      const regNum = ymdToNumber(it.registerDate);
      const endNum = ymdToNumber(it.endDate);
      const debt = Number(it.remainingAmount || 0) > 0;
      let status = "active";
      if (todayNum >= regNum && todayNum <= endNum) {
        status = "active";
      } else if (todayNum > endNum) {
        status = debt ? "debt" : "ended";
      } else {
        // قبل از شروع؛ در حال حاضر به عنوان فعال در نظر می‌گیریم
        status = "active";
      }
      return { ...it, _status: status };
    });
  }, [items, getTodayJalaliYmd]);

  const filtered = useMemo(() => {
    let list =
      activeTab === "all"
        ? withStatus
        : withStatus.filter((it) => it._status === activeTab);
    const term = (tableSearch || "").trim().toLowerCase();
    if (term) {
      list = list.filter((it) => {
        const fn = (it.child?.firstName || "").toLowerCase();
        const ln = (it.child?.lastName || "").toLowerCase();
        const full = `${fn} ${ln}`.trim();
        return fn.includes(term) || ln.includes(term) || full.includes(term);
      });
    }
    if (gradeFilter) {
      list = list.filter((it) => (it.grade || "") === gradeFilter);
    }
    return list;
  }, [withStatus, activeTab, tableSearch, gradeFilter]);

  const counts = useMemo(() => {
    const totals = { all: withStatus.length, active: 0, ended: 0, debt: 0 };
    withStatus.forEach((it) => {
      totals[it._status] += 1;
    });
    return totals;
  }, [withStatus]);

  const handleView = (row) => {
    // placeholder for modal navigation
    console.log("view", row);
  };

  const handlePay = (row) => {
    setSelectedRow(row);
    setPaymentOpen(true);
  };

  const handleEdit = (row) => {
    setSelectedRow(row);
    setEditOpen(true);
  };

  const handleSms = (row) => {
    setSelectedRow(row);
    setSmsOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">
              گزارش ثبت‌نام‌ها و مقاطع
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 mt-2">
              نمایش لیست ثبت‌نام کودکان به تفکیک وضعیت
            </p>
          </div>
          <button
            className="animated-gradient-btn text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg flex items-center gap-2"
            onClick={() => setAddOpen(true)}
          >
            <PlusCircleIcon className="h-5 w-5" />
            <span>ثبت نامی جدید</span>
          </button>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10">
        {/* Tabs + Search/Filter */}
        <div className="px-4 sm:px-6 pt-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative w-full md:w-80">
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-slate-400" />
                <input
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="جستجو بر اساس نام یا نام خانوادگی کودک..."
                  className="w-full pr-10 pl-3 py-2 rounded-lg border bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100 border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500"
                />
              </div>
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="">همه مقاطع</option>
                <option value="شیرخوار">شیرخوار</option>
                <option value="نوباوه">نوباوه</option>
                <option value="پیش یک">پیش یک</option>
                <option value="پیش دو">پیش دو</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { key: "all", label: "همه" },
                { key: "active", label: "فعال" },
                { key: "ended", label: "پایان‌یافته" },
                { key: "debt", label: "بدهکار" },
              ].map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3 sm:px-4 py-2 rounded-lg text-sm transition-colors border ${
                      isActive
                        ? "bg-primary-600 text-white border-primary-600"
                        : "bg-white/50 dark:bg-white/5 text-gray-700 dark:text-slate-200 border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="align-middle">{tab.label}</span>
                    <span
                      className={`ml-2 mr-2 inline-flex items-center justify-center min-w-[2rem] h-6 px-2 rounded-full text-xs font-medium ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-slate-300"
                      }`}
                    >
                      {counts[tab.key] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Table */}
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
                      تاریخ ثبت‌نام
                    </th>
                    <th className="hidden md:table-cell px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      مقطع
                    </th>
                    <th className="hidden md:table-cell px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      اتمام ثبت‌نام
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      مانده
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white/50 dark:bg-slate-800/50 divide-y divide-gray-200 dark:divide-white/10">
                  {filtered.map((row, index) => (
                    <tr
                      key={row.id}
                      className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors duration-200"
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
                                const sibling =
                                  e.currentTarget.nextElementSibling;
                                if (sibling) sibling.classList.remove("hidden");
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
                              {row.child?.birthdate}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-200">
                        {row.registerDate || "-"}
                      </td>

                      <td className="hidden md:table-cell px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-200">
                        {row.grade || "-"}
                      </td>

                      <td className="hidden md:table-cell px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-200">
                        {row.endDate || "-"}
                      </td>

                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            Number(row.remainingAmount) > 0
                              ? "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300"
                              : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300"
                          }`}
                        >
                          {formatCurrency(row.remainingAmount)}
                        </span>
                      </td>

                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2 space-x-reverse">
                          
                          {Number(row.remainingAmount) > 0 && (
                            <button
                              onClick={() => handleSms(row)}
                              className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900 transition-colors duration-200"
                              title="ارسال پیامک درخواست پرداخت"
                            >
                              <ChatBubbleLeftRightIcon className="h-4 w-4" />
                            </button>
                          )}
                          {activeTab !== "active" && (
                            <>
                              <button
                                onClick={() => handlePay(row)}
                                className="text-amber-600 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300 p-1 rounded hover:bg-amber-50 dark:hover:bg-amber-900 transition-colors duration-200"
                              >
                                <CreditCardIcon className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleEdit(row)}
                            className="text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white p-1 rounded hover:bg-gray-50 dark:hover:bg-white/10 transition-colors duration-200"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="px-4 sm:px-6 py-10 text-center text-gray-500 dark:text-slate-400">
                  موردی برای نمایش وجود ندارد.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <EditChildGradleModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        data={selectedRow}
        onSaved={fetchData}
      />
      <AddChildGradleModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={fetchData}
      />
      <PeymentChildGradleModal
        isOpen={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        data={selectedRow}
        onSaved={fetchData}
      />
      <SmsAmountSenderModal
        isOpen={smsOpen}
        onClose={() => setSmsOpen(false)}
        data={selectedRow}
        onSuccess={fetchData}
      />
    </div>
  );
};

export default Analytics;
