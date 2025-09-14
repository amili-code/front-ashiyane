import React, { useState, useEffect } from "react";
import { ClockIcon } from "@heroicons/react/24/outline";
import api from "../../../utils/api";
import { successAlert, errorAlert } from "../../alert/Alert";

const PeymentEditModal = ({ isOpen, onClose, payment, onSaved }) => {
  const [form, setForm] = useState({
    status: "",
    paymentDate: "",
    paymentTime: "",
    trackingNumber: "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const statusOptions = ["برداشت شده", "در انتظار برداشت", "پرداخت نشده"];

  useEffect(() => {
    if (isOpen && payment) {
      setForm({
        status: payment.status || "",
        paymentDate: payment.paymentDate || "",
        paymentTime: payment.paymentTime || "",
        trackingNumber: payment.trackingNumber || "",
        description: payment.description || "",
      });
      setErrors({});
    }
  }, [isOpen, payment]);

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

  const validateForm = () => {
    const newErrors = {};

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
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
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
        title: payment.title,
        amount: payment.amount,
        paymentType: payment.paymentType,
        status: form.status,
        trackingNumber: form.trackingNumber || null,
        description: form.description || null,
        childId: payment.childId,
        childGradeId: payment.childGradeId,
      };

      // Add conditional fields based on status
      if (form.status === "برداشت شده") {
        payload.paymentDate = form.paymentDate;
        payload.paymentTime = form.paymentTime;
        payload.dueDate = form.paymentDate;
      } else if (form.status === "در انتظار برداشت") {
        payload.paymentDate = form.paymentDate;
        payload.paymentTime = null;
        payload.dueDate = form.paymentDate;
      } else if (form.status === "پرداخت نشده") {
        payload.paymentDate = null;
        payload.paymentTime = null;
        payload.dueDate = null;
      }

      await api.put(`/payment/${payment.id}`, payload);
      successAlert("پرداخت با موفقیت ویرایش شد");
      onSaved?.();
      onClose?.();
    } catch (err) {
      console.error("Error updating payment:", err);
      errorAlert("ویرایش پرداخت ناموفق بود");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || !payment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-white/10 p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">
            ویرایش پرداخت
          </h3>
          <p className="text-sm text-gray-600 dark:text-slate-300">
            {payment.child?.firstName} {payment.child?.lastName} - مبلغ:{" "}
            {Number(payment.amount || 0).toLocaleString("fa-IR")} تومان
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* فیلدهای غیرقابل ویرایش */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                عنوان پرداخت
              </label>
              <input
                value={payment.title || ""}
                disabled
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                مبلغ
              </label>
              <input
                value={
                  Number(payment.amount || 0).toLocaleString("fa-IR") + " تومان"
                }
                disabled
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                نوع پرداخت
              </label>
              <input
                value={payment.paymentType || ""}
                disabled
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 cursor-not-allowed"
              />
            </div>
          </div>

          {/* وضعیت پرداخت */}
          <div>
            <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
              وضعیت پرداخت *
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

          {/* تاریخ و زمان پرداخت - فقط برای وضعیت "برداشت شده" */}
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
                    تاریخ پرداخت (1404/01/01) *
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
                    زمان پرداخت (12:30) *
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

          {/* تاریخ پرداخت - برای وضعیت "در انتظار برداشت" */}
          {form.status === "در انتظار برداشت" && (
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
                تاریخ پرداخت (1404/01/01) *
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
          )}

          {/* فیلدهای اختیاری */}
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
              {submitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PeymentEditModal;
