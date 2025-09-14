import React, { useEffect, useState } from "react";
import api from "../../../utils/api";
import { successAlert, errorAlert } from "../../alert/Alert";

const EditMoteghayerModal = ({ isOpen, onClose, data, onSaved }) => {
  const [form, setForm] = useState({
    title: "",
    remainingAmount: "",
  });
  const [submitting, setSubmitting] = useState(false);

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

      if (!num) return "";
      if (num === 0) return "صفر";

      const chunkToWords = (n) => {
        const h = Math.floor(n / 100);
        const t = Math.floor((n % 100) / 10);
        const o = n % 10;
        const parts = [];
        if (h) parts.push(hundreds[h]);
        if (t === 1) {
          parts.push(teens[o]);
        } else {
          if (t) parts.push(tens[t]);
          if (o) parts.push(ones[o]);
        }
        return parts.join(" و ");
      };

      const parts = [];
      let idx = 0;
      while (num > 0 && idx < scales.length) {
        const chunk = num % 1000;
        if (chunk) {
          const words = chunkToWords(chunk);
          parts.unshift(`${words}${scales[idx] ? " " + scales[idx] : ""}`);
        }
        num = Math.floor(num / 1000);
        idx += 1;
      }
      return parts.join(" و ");
    } catch {
      return "";
    }
  };

  useEffect(() => {
    if (isOpen && data) {
      setForm({
        title: data.title || "",
        remainingAmount: data.remainingAmount ?? "",
      });
    }
  }, [isOpen, data]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "remainingAmount") {
      // Normalize Persian/Arabic digits to ASCII and strip separators
      const mapPersianToAscii = (str) =>
        String(str || "")
          .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
          .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
          .replace(/[٬,،\s]/g, "");
      const normalized = mapPersianToAscii(value).replace(/[^0-9]/g, "");
      setForm((prev) => ({ ...prev, remainingAmount: normalized }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!data?.id) return;
    try {
      setSubmitting(true);
      await api.put(`/moteghayer/${data.id}`, {
        title: form.title,
        remainingAmount: Number(form.remainingAmount || 0),
        childId: data.childId || data.child?.id,
      });
      successAlert("ویرایش با موفقیت انجام شد");
      onSaved?.();
      onClose?.();
    } catch (err) {
      console.error("Error updating moteghayer:", err);
      errorAlert("ویرایش ناموفق بود");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-white/10 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">
          ویرایش هزینه متغیر
        </h3>
        <div className="flex items-center gap-3 mb-4">
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center">
            {data?.child?.image ? (
              <img
                src={`http://localhost:5001/children/image/${String(
                  data.child.image
                )
                  .split("/")
                  .pop()}`}
                alt={data?.child?.firstName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span className="text-white text-lg font-bold">
                {data?.child?.firstName?.[0] || "U"}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">
              {data?.child?.firstName} {data?.child?.lastName}
            </div>
            {data?.child?.fatherPhone && (
              <div className="text-xs text-gray-500 dark:text-slate-400">
                {data.child.fatherPhone}
              </div>
            )}
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
              عنوان هزینه
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
              placeholder="عنوان هزینه را وارد کنید"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">
              مانده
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
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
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

export default EditMoteghayerModal;
