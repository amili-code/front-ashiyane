import React, { useEffect, useMemo, useState } from "react";
import { ClockIcon } from "@heroicons/react/24/outline";
import api from "../../../utils/api";
import { successAlert, errorAlert } from "../../alert/Alert";

const PeymentChildGradleModal = ({ isOpen, onClose, data, onSaved }) => {
  const [form, setForm] = useState({
    title: "",
    amount: "",
    paymentDate: "",
    paymentTime: "",
    paymentType: "",
    status: "",
    dueDate: "",
    trackingNumber: "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const paymentTypeOptions = useMemo(() => ["نقدی", "چک"], []);
  const statusOptions = useMemo(() => ["برداشت شده", "در انتظار برداشت"], []);

  useEffect(() => {
    if (!isOpen || !data) return;

    // Set default values
    const childName = `${data.child?.firstName || ""} ${
      data.child?.lastName || ""
    }`.trim();

    // Determine if this is a grade payment or moteghayerat payment
    const isGradePayment = data.grade !== undefined;
    const titlePrefix = isGradePayment
      ? "پرداخت هزینه ی شهریه"
      : "پرداخت هزینه";

    setForm({
      title: `${titlePrefix} ${childName}`,
      amount: data.remainingAmount || "",
      paymentDate: "",
      paymentTime: "",
      paymentType: "",
      status: "",
      dueDate: "",
      trackingNumber: "",
      description: "",
    });
    setErrors({});
  }, [isOpen, data]);

  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const toPersianNumber = (val) =>
    String(val).replace(/[0-9]/g, (d) => persianDigits[Number(d)]);

  // تابع دریافت تاریخ و ساعت فعلی
  const getCurrentDateTime = () => {
    try {
      const now = new Date();

      // تاریخ شمسی
      const dateFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      const dateParts = dateFmt.formatToParts(now);
      const year = dateParts.find((p) => p.type === "year")?.value || "";
      const month = dateParts.find((p) => p.type === "month")?.value || "";
      const day = dateParts.find((p) => p.type === "day")?.value || "";
      const persianDate = `${year}/${month}/${day}`;

      // ساعت
      const timeFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const timeParts = timeFmt.formatToParts(now);
      const hour = timeParts.find((p) => p.type === "hour")?.value || "";
      const minute = timeParts.find((p) => p.type === "minute")?.value || "";
      const persianTime = `${hour}:${minute}`;

      return { date: persianDate, time: persianTime };
    } catch (error) {
      console.error("خطا در دریافت تاریخ و ساعت:", error);
      return { date: "", time: "" };
    }
  };

  const handleSetCurrentDateTime = () => {
    const { date, time } = getCurrentDateTime();
    setForm((prev) => ({
      ...prev,
      paymentDate: date,
      paymentTime: time,
    }));
  };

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

  const validateForm = () => {
    const newErrors = {};

    // Title validation
    if (!form.title || form.title.trim().length === 0) {
      newErrors.title = "عنوان پرداخت الزامی است";
    }

    // Amount validation
    if (!form.amount || Number(form.amount) <= 0) {
      newErrors.amount = "مبلغ پرداخت الزامی است";
    } else if (Number(form.amount) > Number(data?.remainingAmount || 0)) {
      newErrors.amount = "مبلغ نمی‌تواند بیشتر از مانده باشد";
    }

    // Payment type validation
    if (!form.paymentType) {
      newErrors.paymentType = "نوع پرداخت الزامی است";
    }

    // Status validation
    if (!form.status) {
      newErrors.status = "وضعیت پرداخت الزامی است";
    }

    // Date validation based on status
    const ymdRegex = /^\d{4}\/\d{2}\/\d{2}$/;
    const timeRegex = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

    if (form.status === "برداشت شده") {
      if (!form.paymentDate || !ymdRegex.test(form.paymentDate)) {
        newErrors.paymentDate = "تاریخ پرداخت را با فرمت 1404/01/01 وارد کنید";
      }
      if (!form.paymentTime || !timeRegex.test(form.paymentTime)) {
        newErrors.paymentTime = "زمان پرداخت را با فرمت 12:30 وارد کنید";
      }
    } else if (form.status === "در انتظار برداشت") {
      if (!form.dueDate || !ymdRegex.test(form.dueDate)) {
        newErrors.dueDate = "تاریخ سررسید را با فرمت 1404/01/01 وارد کنید";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "amount") {
      const normalized = String(value || "")
        .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
        .replace(/[٬,،\s]/g, "")
        .replace(/[^0-9]/g, "");
      setForm((prev) => ({ ...prev, amount: normalized }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        title: form.title,
        amount: Number(form.amount),
        paymentType: form.paymentType,
        status: form.status,
        childId: data.child.id,
        trackingNumber: form.trackingNumber || null,
        description: form.description || null,
      };

      // Add appropriate ID based on payment type
      if (data.grade !== undefined) {
        // This is a grade payment
        payload.childGradeId = data.id;
      } else {
        // This is a moteghayerat payment
        payload.motaghayeratId = data.id;
      }

      // Add conditional fields based on status
      if (form.status === "برداشت شده") {
        payload.paymentDate = form.paymentDate;
        payload.paymentTime = form.paymentTime;
        payload.dueDate = form.paymentDate;
      } else if (form.status === "در انتظار برداشت") {
        payload.paymentDate = form.dueDate;
        payload.paymentTime = null;
        payload.dueDate = form.dueDate;
      }

      await api.post("/payment", payload);
      successAlert("پرداخت با موفقیت ثبت شد");
      onSaved?.();
      onClose?.();
    } catch (err) {
      console.error("Error creating payment:", err);
      errorAlert("ثبت پرداخت ناموفق بود");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || !data) return null;

  const remainingAmount = Number(data.remainingAmount || 0);
  const isFullyPaid = remainingAmount === 0;

  if (isFullyPaid) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/40" onClick={onClose} />
        <div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-white/10 p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-emerald-600 dark:text-emerald-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">
              تسویه کامل انجام شده
            </h3>
            <p className="text-sm text-gray-600 dark:text-slate-300 mb-6">
              امکان ثبت پرداخت جدید وجود ندارد
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-white/10 p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">
            ثبت پرداخت
          </h3>
          <p className="text-sm text-gray-600 dark:text-slate-300">
            {data.child?.firstName} {data.child?.lastName} - مبلغ مانده:{" "}
            {remainingAmount.toLocaleString("fa-IR")} تومان
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
              عنوان پرداخت
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
              placeholder="عنوان پرداخت"
            />
            {errors.title && (
              <div className="mt-1 text-xs text-red-600">{errors.title}</div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                مبلغ پرداخت
              </label>
              <input
                name="amount"
                type="text"
                value={
                  form.amount
                    ? toPersianNumber(
                        Number(form.amount).toLocaleString("fa-IR")
                      )
                    : ""
                }
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                placeholder="۰"
                inputMode="numeric"
              />
              {Number(form.amount || 0) > 0 && (
                <div className="mt-1 text-xs text-gray-600 dark:text-slate-300">
                  {numberToPersianWords(Number(form.amount))} تومان
                </div>
              )}
              {errors.amount && (
                <div className="mt-1 text-xs text-red-600">{errors.amount}</div>
              )}
            </div>

            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                نوع پرداخت
              </label>
              <select
                name="paymentType"
                value={form.paymentType}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-colors"
              >
                <option value="" disabled>
                  انتخاب کنید
                </option>
                {paymentTypeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.paymentType && (
                <div className="mt-1 text-xs text-red-600">
                  {errors.paymentType}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
              وضعیت پرداخت
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg border bg-white text-gray-900 border-gray-200 dark:border-white/10 dark:bg-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-colors"
            >
              <option value="" disabled>
                انتخاب کنید
              </option>
              {statusOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.status && (
              <div className="mt-1 text-xs text-red-600">{errors.status}</div>
            )}
          </div>

          {form.status === "برداشت شده" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSetCurrentDateTime}
                  className="inline-flex items-center space-x-2 space-x-reverse px-3 py-2 text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                >
                  <ClockIcon className="h-4 w-4" />
                  <span>تاریخ و ساعت فعلی</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                    تاریخ پرداخت (1404/01/01)
                  </label>
                  <input
                    name="paymentDate"
                    value={form.paymentDate}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                    placeholder="1404/01/01"
                  />
                  {errors.paymentDate && (
                    <div className="mt-1 text-xs text-red-600">
                      {errors.paymentDate}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                    زمان پرداخت (12:30)
                  </label>
                  <input
                    name="paymentTime"
                    value={form.paymentTime}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                    placeholder="12:30"
                  />
                  {errors.paymentTime && (
                    <div className="mt-1 text-xs text-red-600">
                      {errors.paymentTime}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {form.status === "در انتظار برداشت" && (
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                تاریخ سررسید (1404/01/01)
              </label>
              <input
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                placeholder="1404/01/01"
              />
              {errors.dueDate && (
                <div className="mt-1 text-xs text-red-600">
                  {errors.dueDate}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                شماره پیگیری (اختیاری)
              </label>
              <input
                name="trackingNumber"
                value={form.trackingNumber}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                placeholder="شماره پیگیری"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                توضیحات (اختیاری)
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100 resize-none"
                placeholder="توضیحات اضافی"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4">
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
              {submitting ? "در حال ثبت..." : "ثبت پرداخت"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PeymentChildGradleModal;
