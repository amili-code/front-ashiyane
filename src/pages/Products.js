import React, { useEffect, useMemo, useState } from "react";
import {
  CreditCardIcon,
  PencilIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import api from "../utils/api";
import AddMoteghayerModal from "../components/modal/moteghayerat/addMoteghayerModal";
import EditMoteghayerModal from "../components/modal/moteghayerat/editMoteghayerModal";
import PeymentChildGradleModal from "../components/modal/child-gradle/peymentChildGradleModal";
import SmsAmountSenderModal from "../components/modal/sms/smsAmountSenderModal";

const Products = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | paid | unpaid
  const [sort, setSort] = useState("newest"); // newest | oldest
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [smsOpen, setSmsOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/rel/child-moteghayer");
      setItems(res.data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching child-moteghayer:", err);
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

  const formatPersianDateTime = (iso) => {
    try {
      const d = new Date(iso);
      const dateFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      const timeFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
        hour: "2-digit",
        minute: "2-digit",
      });
      return `${dateFmt.format(d)} - ${timeFmt.format(d)}`;
    } catch {
      return iso;
    }
  };

  const filtered = useMemo(() => {
    const term = (search || "").trim().toLowerCase();
    let list = items;
    if (term) {
      list = list.filter((it) => {
        const fn = (it.child?.firstName || "").toLowerCase();
        const ln = (it.child?.lastName || "").toLowerCase();
        const full = `${fn} ${ln}`.trim();
        return (
          fn.includes(term) ||
          ln.includes(term) ||
          full.includes(term) ||
          (it.title || "").toLowerCase().includes(term)
        );
      });
    }
    if (statusFilter === "paid") {
      list = list.filter((it) => Number(it.remainingAmount || 0) === 0);
    } else if (statusFilter === "unpaid") {
      list = list.filter((it) => Number(it.remainingAmount || 0) > 0);
    }
    list = list.slice().sort((a, b) => {
      const da = new Date(a.createdAt).getTime();
      const db = new Date(b.createdAt).getTime();
      return sort === "newest" ? db - da : da - db;
    });
    return list;
  }, [items, search, statusFilter, sort]);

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
              مدیریت هزینه‌های متغیر
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 mt-2">
              نمایش هزینه‌های متغیر کودکان
            </p>
          </div>
          <button
            className="animated-gradient-btn text-white px-6 py-3 rounded-lg flex items-center gap-2"
            onClick={() => setAddOpen(true)}
          >
            <PlusIcon className="h-5 w-5" />
            <span>افزودن هزینه جدید</span>
          </button>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10">
        <div className="px-4 sm:px-6 pt-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative w-full md:w-80">
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جستجو بر اساس نام یا نام خانوادگی کودک یا عنوان..."
                  className="w-full pr-10 pl-3 py-2 rounded-lg border bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100 border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="all">همه</option>
                <option value="unpaid">پرداخت نشده</option>
                <option value="paid">پرداخت شده</option>
              </select>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="newest">نزدیک‌ترین</option>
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
                      عنوان
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      ایجاد
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      مانده
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                      وضعیت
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
                            {row.child?.image ? (
                              <img
                                src={`http://localhost:5001/children/image/${String(
                                  row.child.image
                                )
                                  .split("/")
                                  .pop()}`}
                                alt={row.child?.firstName}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <span className="hidden absolute text-white font-medium text-xs sm:text-sm">
                                {row.child?.firstName?.charAt(0) || "U"}
                              </span>
                            )}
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
                        {row.title || "-"}
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-200">
                        {formatPersianDateTime(row.createdAt)}
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-slate-300">
                          {formatCurrency(row.remainingAmount)}
                        </span>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            Number(row.remainingAmount) > 0
                              ? "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300"
                              : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300"
                          }`}
                        >
                          {Number(row.remainingAmount) > 0
                            ? "پرداخت نشده"
                            : "پرداخت شده"}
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
                          <button
                            onClick={() => handlePay(row)}
                            className="text-amber-600 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300 p-1 rounded hover:bg-amber-50 dark:hover:bg-amber-900 transition-colors duration-200"
                          >
                            <CreditCardIcon className="h-4 w-4" />
                          </button>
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
      <AddMoteghayerModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={fetchData}
      />
      <EditMoteghayerModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        data={selectedRow}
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

export default Products;
