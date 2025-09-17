import React from "react";
import { ShieldCheckIcon } from "@heroicons/react/24/outline";
import api from "../utils/api";
import { useEffect, useState } from "react";
import { errorAlert } from "../components/alert/Alert";
import AddTeacher from "../components/modal/teachers/addTeacher";

const Security = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/teacher");
        const sorted = [...(data || [])].sort((a, b) => b.id - a.id);
        setTeachers(sorted);
      } catch (e) {
        console.error(e);
        errorAlert("خطا در دریافت لیست مربیان");
      } finally {
        setLoading(false);
      }
    };
    fetchTeachers();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">
              مدیریت کارمندان
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 mt-2">
              مشاهده اطلاعات کارمندان و عملیات بیمه/حقوق/مرخصی
            </p>
          </div>
          <button
            onClick={() => setIsAddOpen(true)}
            className="animated-gradient-btn text-white px-6 py-3 rounded-lg flex items-center space-x-2 space-x-reverse"
          >
            <span>افزودن کارمند</span>
          </button>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <ShieldCheckIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                فهرست کارمندان
              </h3>
              <p className="text-sm text-gray-600 dark:text-slate-300">
                مرتب‌سازی بر اساس شناسه (نزولی)
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
            <thead className="bg-gray-50 dark:bg-slate-700/50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300">
                  شناسه
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300">
                  نام کارمند
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300">
                  شماره تماس
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300">
                  تاریخ ورود
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300">
                  تاریخ تولد
                </th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center text-gray-500 dark:text-slate-400"
                  >
                    در حال بارگذاری...
                  </td>
                </tr>
              ) : teachers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center text-gray-500 dark:text-slate-400"
                  >
                    مربی‌ای یافت نشد
                  </td>
                </tr>
              ) : (
                teachers.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-gray-50 dark:hover:bg-slate-700/50"
                  >
                    <td className="px-4 py-3 text-sm">{t.id}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-slate-100">
                      {t.firstName} {t.lastName}
                    </td>
                    <td className="px-4 py-3 text-sm">{t.phone || "-"}</td>
                    <td className="px-4 py-3 text-sm">
                      {String(t.entryDate || "-").replaceAll(":", "/")}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {String(t.birthdate || "-").replaceAll(":", "/")}
                    </td>
                    <td className="px-4 py-3 text-left">
                      <div className="flex items-center space-x-2 space-x-reverse justify-end">
                        <button className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs">
                          بیمه
                        </button>
                        <button className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs">
                          حقوق
                        </button>
                        <button className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-xs">
                          مرخصی
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddTeacher
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onCreated={() => {
          // refresh list
          (async () => {
            try {
              setLoading(true);
              const { data } = await api.get("/teacher");
              const sorted = [...(data || [])].sort((a, b) => b.id - a.id);
              setTeachers(sorted);
            } catch (e) {
              console.error(e);
            } finally {
              setLoading(false);
            }
          })();
        }}
      />
    </div>
  );
};

export default Security;
