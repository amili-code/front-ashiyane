import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import api from "../../../utils/api";
import { successAlert, errorAlert } from "../../../components/alert/Alert";

const AddTeacher = ({ isOpen, onClose, onCreated }) => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [entryDate, setEntryDate] = useState(""); // yyyy/mm/dd
  const [birthdate, setBirthdate] = useState(""); // yyyy/mm/dd
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFirstName("");
      setLastName("");
      setPhone("");
      setEntryDate("");
      setBirthdate("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const setTodayForEntryDate = () => {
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
      setEntryDate(`${year}/${month}/${day}`);
    } catch {
      // silently ignore
    }
  };

  const isValidPhone = (value) => {
    const cleaned = String(value).trim();
    // ایران: شروع با 09 و 11 رقم
    return /^09\d{9}$/.test(cleaned);
  };

  const isValidDate = (value) => {
    const v = String(value || "").trim();
    if (!/^\d{4}\/\d{2}\/\d{2}$/.test(v)) return false;
    const [, m, d] = v.split("/").map((x) => parseInt(x, 10));
    if (m < 1 || m > 12) return false;
    if (d < 1 || d > 31) return false;
    return true;
  };

  const toColonDate = (value) => String(value).replaceAll("/", ":");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      errorAlert("نام و نام خانوادگی را وارد کنید");
      return;
    }
    if (!isValidPhone(phone)) {
      errorAlert("شماره موبایل معتبر نیست. مثال: 09123456789");
      return;
    }
    if (!isValidDate(entryDate)) {
      errorAlert("تاریخ ورود معتبر نیست. فرمت: yyyy/mm/dd");
      return;
    }
    if (!isValidDate(birthdate)) {
      errorAlert("تاریخ تولد معتبر نیست. فرمت: yyyy/mm/dd");
      return;
    }

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      entryDate: toColonDate(entryDate),
      birthdate: toColonDate(birthdate),
    };

    setSubmitting(true);
    try {
      await api.post("/teacher", payload);
      successAlert("کارمند جدید با موفقیت ثبت شد");
      onCreated?.();
      onClose?.();
    } catch (err) {
      console.error(err);
      errorAlert("خطا در ثبت کارمند");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-xl w-full overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
            افزودن کارمند جدید
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg"
          >
            <XMarkIcon className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                نام
              </label>
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border-gray-300 dark:border-slate-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                نام خانوادگی
              </label>
              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border-gray-300 dark:border-slate-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                شماره موبایل
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border-gray-300 dark:border-slate-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                تاریخ ورود (yyyy/mm/dd)
              </label>
              <div className="flex items-center gap-2">
                <input
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  placeholder="1404/06/25"
                  className="flex-1 px-3 py-2 rounded-lg border bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border-gray-300 dark:border-slate-600"
                />
                <button
                  type="button"
                  onClick={setTodayForEntryDate}
                  className="px-3 py-2 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                >
                  امروز
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                تاریخ تولد (yyyy/mm/dd)
              </label>
              <input
                value={birthdate}
                onChange={(e) => setBirthdate(e.target.value)}
                placeholder="1360/03/23"
                className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border-gray-300 dark:border-slate-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white rounded-lg"
            >
              {submitting ? "در حال ثبت..." : "ثبت کارمند"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTeacher;
