import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';

const EditChildGradleModal = ({ isOpen, onClose, data, onSaved }) => {
  const [form, setForm] = useState({
    registerDate: '',
    endDate: '',
    grade: '',
    remainingAmount: '',
    childId: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && data) {
      setForm({
        registerDate: data.registerDate || '',
        endDate: data.endDate || '',
        grade: data.grade || '',
        remainingAmount: data.remainingAmount ?? '',
        childId: data.childId || data.child?.id || '',
      });
    }
  }, [isOpen, data]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!data?.id) return;
    try {
      setSubmitting(true);
      await api.put(`/gradle/${data.id}`, {
        registerDate: form.registerDate,
        endDate: form.endDate,
        grade: form.grade,
        remainingAmount: Number(form.remainingAmount || 0),
        childId: Number(form.childId),
      });
      onSaved?.();
      onClose?.();
    } catch (err) {
      console.error('Error updating gradle:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-white/10 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">ویرایش ثبت‌نام</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">تاریخ ثبت‌نام (yyyy/mm/dd)</label>
              <input
                name="registerDate"
                value={form.registerDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                placeholder="1403/01/01"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">تاریخ اتمام (yyyy/mm/dd)</label>
              <input
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                placeholder="1404/01/02"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">مقطع</label>
              <input
                name="grade"
                value={form.grade}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                placeholder="نوباوه"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">مانده</label>
              <input
                name="remainingAmount"
                type="number"
                value={form.remainingAmount}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-slate-300 mb-1">شناسه کودک</label>
              <input
                name="childId"
                type="number"
                value={form.childId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                placeholder="3"
              />
            </div>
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
              {submitting ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditChildGradleModal;
