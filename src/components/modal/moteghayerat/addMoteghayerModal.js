import React, { useEffect, useMemo, useState } from "react";
import api from "../../../utils/api";
import { successAlert, errorAlert } from "../../alert/Alert";

const AddMoteghayerModal = ({ isOpen, onClose, onSaved }) => {
  const [step, setStep] = useState(1); // 1: select children, 2: form
  const [children, setChildren] = useState([]);
  const [childrenLoading, setChildrenLoading] = useState(false);
  const [childrenError, setChildrenError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [gradeFilter, setGradeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("active"); // active | all
  const [selectedChildren, setSelectedChildren] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [form, setForm] = useState({
    title: "",
    remainingAmount: "",
  });
  const [errors, setErrors] = useState({ title: "", remainingAmount: "" });
  const [submitting, setSubmitting] = useState(false);

  const gradeOptions = useMemo(
    () => ["شیرخوار", "نوباوه", "پیش یک", "پیش دو"],
    []
  );

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setSelectedChildren([]);
    setForm({ title: "", remainingAmount: "" });
    setErrors({ title: "", remainingAmount: "" });
    setSearchTerm("");
    setGradeFilter("");
    setStatusFilter("all");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const fetchChildren = async () => {
      try {
        setChildrenLoading(true);
        let res;
        if (gradeFilter) {
          // Fetch from child-gradle endpoint when grade filter is selected
          res = await api.get("/rel/child-gradle");
          // Extract children from the gradle data and add grade info
          const childrenData = (res.data || []).map((item) => ({
            ...item.child,
            grade: item.grade,
            registerDate: item.registerDate,
            endDate: item.endDate,
            remainingAmount: item.remainingAmount,
          }));
          setChildren(childrenData);
        } else {
          // Fetch all children when no grade filter
          res = await api.get("/children");
          setChildren(res.data || []);
        }
        setChildrenError(null);
      } catch (err) {
        console.error("Error fetching children:", err);
        setChildrenError("خطا در دریافت لیست بچه‌ها");
      } finally {
        setChildrenLoading(false);
      }
    };
    fetchChildren();
  }, [isOpen, gradeFilter]);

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
      return `${year}/${month}/${day}`; // 1403/01/01
    } catch {
      return "";
    }
  };

  const ymdToNumber = (ymd) => {
    if (!ymd) return 0;
    const digits = ymd.replaceAll("/", "");
    const num = Number(digits);
    return isNaN(num) ? 0 : num;
  };

  const filteredChildren = useMemo(() => {
    const isChildActive = (child) => {
      if (!child.registerDate || !child.endDate) return false;
      const today = getTodayJalaliYmd();
      const todayNum = ymdToNumber(today);
      const regNum = ymdToNumber(child.registerDate);
      const endNum = ymdToNumber(child.endDate);
      return todayNum >= regNum && todayNum <= endNum;
    };

    let list = children || [];

    // Search filter
    const term = (searchTerm || "").trim().toLowerCase();
    if (term) {
      list = list.filter((c) => {
        const full = `${c.firstName || ""} ${c.lastName || ""}`
          .trim()
          .toLowerCase();
        return (
          (c.firstName || "").toLowerCase().includes(term) ||
          (c.lastName || "").toLowerCase().includes(term) ||
          full.includes(term)
        );
      });
    }

    // Grade filter
    if (gradeFilter) {
      list = list.filter((c) => (c.grade || "") === gradeFilter);
    }

    // Status filter - check if child is active based on date ranges
    if (statusFilter === "active") {
      list = list.filter((c) => isChildActive(c));
    }

    return list;
  }, [children, searchTerm, gradeFilter, statusFilter]);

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
  }, [searchTerm, gradeFilter, statusFilter]);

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
      <div className="flex items-center justify-center space-x-2 space-x-reverse mt-4">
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

  const isChildActive = (child) => {
    if (!child.registerDate || !child.endDate) return false;
    const today = getTodayJalaliYmd();
    const todayNum = ymdToNumber(today);
    const regNum = ymdToNumber(child.registerDate);
    const endNum = ymdToNumber(child.endDate);
    return todayNum >= regNum && todayNum <= endNum;
  };

  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const toPersianNumber = (val) =>
    String(val).replace(/[0-9]/g, (d) => persianDigits[Number(d)]);

  const numberToPersianWords = (num) => {
    try {
      const ones = [
        "",
        "یک",
        "دو",
        "سه",
        "چهار",
        "پنج",
        "شش",
        "هفت",
        "هشت",
        "نه",
      ];
      const tens = [
        "",
        "ده",
        "بیست",
        "سی",
        "چهل",
        "پنجاه",
        "شصت",
        "هفتاد",
        "هشتاد",
        "نود",
      ];
      const teens = [
        "ده",
        "یازده",
        "دوازده",
        "سیزده",
        "چهارده",
        "پانزده",
        "شانزده",
        "هفده",
        "هجده",
        "نوزده",
      ];
      const hundreds = [
        "",
        "صد",
        "دویست",
        "سیصد",
        "چهارصد",
        "پانصد",
        "ششصد",
        "هفتصد",
        "هشتصد",
        "نهصد",
      ];
      const scales = ["", "هزار", "میلیون", "میلیارد", "تریلیون"];
      if (!num && num !== 0) return "";
      if (num === 0) return "صفر";
      const chunkToWords = (n) => {
        const h = Math.floor(n / 100);
        const t = Math.floor((n % 100) / 10);
        const o = n % 10;
        const parts = [];
        if (h) parts.push(hundreds[h]);
        if (t === 1) parts.push(teens[o]);
        else {
          if (t) parts.push(tens[t]);
          if (o) parts.push(ones[o]);
        }
        return parts.join(" و ");
      };
      const parts = [];
      let idx = 0;
      while (num > 0 && idx < scales.length) {
        const chunk = num % 1000;
        if (chunk)
          parts.unshift(
            `${chunkToWords(chunk)}${scales[idx] ? " " + scales[idx] : ""}`
          );
        num = Math.floor(num / 1000);
        idx += 1;
      }
      return parts.join(" و ");
    } catch {
      return "";
    }
  };

  const validateForm = (title, remainingAmount) => {
    const newErrors = { title: "", remainingAmount: "" };
    if (!title || title.trim().length === 0) {
      newErrors.title = "عنوان هزینه را وارد کنید";
    }
    if (!remainingAmount || Number(remainingAmount) <= 0) {
      newErrors.remainingAmount = "مبلغ هزینه را وارد کنید";
    }
    setErrors(newErrors);
    return !newErrors.title && !newErrors.remainingAmount;
  };

  const getImageUrl = (filename) => {
    if (!filename) return "/default-avatar.png";
    const justFilename = String(filename).split("/").pop();
    return `http://localhost:5001/children/image/${justFilename}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "remainingAmount") {
      const normalized = String(value || "")
        .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
        .replace(/[٬,،\s]/g, "")
        .replace(/[^0-9]/g, "");
      setForm((prev) => ({ ...prev, remainingAmount: normalized }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleChildSelection = (child) => {
    setSelectedChildren((prev) => {
      const isSelected = prev.some((c) => c.id === child.id);
      if (isSelected) {
        return prev.filter((c) => c.id !== child.id);
      } else {
        return [...prev, child];
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedChildren.length === 0) return;

    try {
      setSubmitting(true);
      const isValid = validateForm(form.title, form.remainingAmount);
      if (!isValid) {
        setSubmitting(false);
        return;
      }

      // Create requests for all selected children
      const requests = selectedChildren.map((child) =>
        api.post(`/moteghayer`, {
          title: form.title,
          remainingAmount: Number(form.remainingAmount || 0),
          childId: Number(child.id),
        })
      );

      await Promise.all(requests);
      successAlert(`${selectedChildren.length} هزینه با موفقیت ثبت شد`);
      onSaved?.();
      onClose?.();
    } catch (err) {
      console.error("Error creating moteghayer:", err);
      errorAlert("ثبت هزینه ناموفق بود");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-white/10 p-6">
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <div
              className={`h-2 flex-1 rounded ${
                step >= 1 ? "bg-primary-500" : "bg-gray-200 dark:bg-white/10"
              }`}
            ></div>
            <div
              className={`h-2 flex-1 rounded ${
                step >= 2 ? "bg-primary-500" : "bg-gray-200 dark:bg-white/10"
              }`}
            ></div>
          </div>
          <div className="flex justify-between text-xs mt-1 text-gray-500 dark:text-slate-400">
            <span>انتخاب کودکان</span>
            <span>مشخصات هزینه</span>
          </div>
        </div>

        {step === 1 ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="جستجو بر اساس نام یا نام خانوادگی"
                className="flex-1 min-w-64 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
              />
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="">همه مقاطع</option>
                {gradeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="all">همه</option>
                <option value="active">فعال</option>
              </select>
            </div>

            {selectedChildren.length > 0 && (
              <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-700 rounded-lg p-3">
                <div className="text-sm font-medium text-primary-800 dark:text-primary-200 mb-2">
                  کودکان انتخاب شده ({selectedChildren.length}):
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedChildren.map((child) => (
                    <span
                      key={child.id}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-primary-100 dark:bg-primary-800 text-primary-800 dark:text-primary-200 text-xs rounded-full"
                    >
                      {child.firstName} {child.lastName}
                      <button
                        onClick={() => toggleChildSelection(child)}
                        className="text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-200"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="min-h-[200px] max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
              {childrenLoading ? (
                <div className="flex justify-center items-center h-40">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-500"></div>
                </div>
              ) : childrenError ? (
                <div className="text-red-600 dark:text-red-400 text-sm">
                  {childrenError}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {getCurrentItems(filteredChildren).map((c) => {
                    const isSelected = selectedChildren.some(
                      (child) => child.id === c.id
                    );
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleChildSelection(c)}
                        className={`flex items-center gap-3 p-3 rounded-lg border transition-colors text-right ${
                          isSelected
                            ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                            : "border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center">
                          <img
                            src={getImageUrl(c.image)}
                            alt={c.firstName}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                          <span className="text-white font-bold">
                            {(c.firstName || "U").charAt(0)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">
                            {c.firstName} {c.lastName}
                          </div>
                          {c.fatherPhone && (
                            <div className="text-xs text-gray-500 dark:text-slate-400 truncate">
                              {c.fatherPhone}
                            </div>
                          )}
                          {c.grade && (
                            <div className="text-xs text-blue-600 dark:text-blue-400 truncate">
                              مقطع: {c.grade}
                            </div>
                          )}
                          {c.registerDate && c.endDate && (
                            <div
                              className={`
  text-xs 
  truncate 
  ${
    isChildActive(c)
      ? "text-green-600 dark:text-green-400"
      : "text-red-600 dark:text-red-400"
  }
`}
                            >
                              {isChildActive(c) ? "فعال" : "غیرفعال"}
                            </div>
                          )}
                        </div>
                        {isSelected && (
                          <div className="text-primary-600 dark:text-primary-400">
                            ✓
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
              <Pagination
                currentPage={currentPage}
                totalPages={getTotalPages(filteredChildren)}
                onPageChange={handlePageChange}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-white/10 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-white/10"
              >
                انصراف
              </button>
              <button
                onClick={() => setStep(2)}
                disabled={selectedChildren.length === 0}
                className="animated-gradient-btn text-white px-5 py-2 rounded-lg disabled:opacity-60"
              >
                ادامه ({selectedChildren.length})
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-gray-50 dark:bg-white/5 rounded-lg p-4">
              <div className="text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                کودکان انتخاب شده:
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedChildren.map((child) => (
                  <span
                    key={child.id}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-primary-100 dark:bg-primary-800 text-primary-800 dark:text-primary-200 text-xs rounded-full"
                  >
                    {child.firstName} {child.lastName}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                  عنوان هزینه
                </label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                  placeholder="مثال: هزینه لباس فرم"
                />
                {errors.title && (
                  <div className="mt-1 text-xs text-red-600">
                    {errors.title}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                  مبلغ
                </label>
                <input
                  name="remainingAmount"
                  type="text"
                  value={
                    form.remainingAmount
                      ? toPersianNumber(
                          Number(form.remainingAmount).toLocaleString("fa-IR")
                        )
                      : ""
                  }
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                  placeholder="۰"
                  inputMode="numeric"
                />
                {Number(form.remainingAmount || 0) > 0 && (
                  <div className="mt-1 text-xs text-gray-600 dark:text-slate-300">
                    {numberToPersianWords(Number(form.remainingAmount))} تومان
                  </div>
                )}
                {errors.remainingAmount && (
                  <div className="mt-1 text-xs text-red-600">
                    {errors.remainingAmount}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-white/10 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-white/10"
              >
                قبلی
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-gray-200 dark:border-white/10 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-white/10"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="animated-gradient-btn text-white px-5 py-2 rounded-lg disabled:opacity-60"
                >
                  {submitting
                    ? "در حال ثبت..."
                    : `ثبت برای ${selectedChildren.length} کودک`}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AddMoteghayerModal;
