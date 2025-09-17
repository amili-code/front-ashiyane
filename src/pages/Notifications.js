import React, { useState, useEffect } from "react";
import {
  BellIcon,
  CakeIcon,
  PhoneIcon,
} from "@heroicons/react/24/outline";
import moment from "moment-jalaali";
import api from "../utils/api";
import SmsSenderModal from "../components/modal/sms/smsSenderModal";
import SmsNotigPage from "../components/modal/sms/smsNotigPage";
import {
  confirmYesNo,
  successAlert,
  errorAlert,
} from "../components/alert/Alert";

const Notifications = () => {
  const [birthdayChildren, setBirthdayChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChild, setSelectedChild] = useState(null);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);
  const [allChildren, setAllChildren] = useState([]);
  const [childFinanceMap, setChildFinanceMap] = useState({});
  const [tableLoading, setTableLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isRemainSmsModalOpen, setIsRemainSmsModalOpen] = useState(false);
  const [remainModalPayload, setRemainModalPayload] = useState(null);

  // تابع بررسی تولد امروز
  const isTodayBirthday = (birthdate) => {
    try {
      // تبدیل تاریخ شمسی به میلادی با استفاده از moment-jalaali
      const persianMoment = moment(birthdate, "jYYYY/jMM/jDD");
      const gregorianMoment = persianMoment.clone().format("YYYY-MM-DD");

      // تاریخ امروز
      const today = moment().format("YYYY-MM-DD");

      // مقایسه فقط ماه و روز (بدون سال)
      const todayMonthDay = moment(today).format("MM-DD");
      const birthdayMonthDay = moment(gregorianMoment).format("MM-DD");

      return todayMonthDay === birthdayMonthDay;
    } catch (error) {
      console.error("خطا در تبدیل تاریخ:", error);
      return false;
    }
  };

  // دریافت لیست کودکان
  useEffect(() => {
    const fetchChildren = async () => {
      try {
        setLoading(true);
        const response = await api.get("/children");
        const childrenData = response.data;

        // فیلتر کردن کودکان با تولد امروز
        const todayBirthdayChildren = childrenData.filter((child) =>
          isTodayBirthday(child.birthdate)
        );
        setBirthdayChildren(todayBirthdayChildren);

        // برای جدول اعلانات عمومی
        setAllChildren(childrenData);
        await fetchChildrenFinance(childrenData);
      } catch (error) {
        console.error("خطا در دریافت لیست کودکان:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchChildren();
  }, []);

  // دریافت اطلاعات مالی هر کودک و محاسبه جمع‌ها
  const fetchChildrenFinance = async (childrenList) => {
    try {
      setTableLoading(true);
      const requests = (childrenList || []).map((c) =>
        api.get(`/rel/child/${c.id}`)
      );
      const results = await Promise.allSettled(requests);

      const financeMap = {};
      results.forEach((res, idx) => {
        const child = childrenList[idx];
        if (res.status === "fulfilled") {
          const data = res.value.data || {};
          const payments = Array.isArray(data.childPeyment)
            ? data.childPeyment
            : [];
          const grades = Array.isArray(data.childGradle)
            ? data.childGradle
            : [];
          const variables = Array.isArray(data.childMoteghayer)
            ? data.childMoteghayer
            : [];

          const totalPayments = payments.reduce(
            (sum, p) => sum + Number(p.amount || 0),
            0
          );
          const totalTuitionRemain = grades.reduce(
            (sum, g) => sum + Number(g.remainingAmount || 0),
            0
          );
          const totalVariableRemain = variables.reduce(
            (sum, v) => sum + Number(v.remainingAmount || 0),
            0
          );
          const totalRemain = totalTuitionRemain + totalVariableRemain;

          financeMap[child.id] = {
            totalPayments,
            totalTuitionRemain,
            totalVariableRemain,
            totalRemain,
            raw: data,
          };
        } else {
          financeMap[child.id] = {
            totalPayments: 0,
            totalTuitionRemain: 0,
            totalVariableRemain: 0,
            totalRemain: 0,
            raw: {},
          };
        }
      });

      setChildFinanceMap(financeMap);
    } catch (err) {
      console.error("خطا در دریافت اطلاعات مالی کودکان:", err);
    } finally {
      setTableLoading(false);
    }
  };

  const handleSendSms = (child) => {
    setSelectedChild(child);
    setIsSmsModalOpen(true);
  };

  const handleSmsSuccess = () => {
    // می‌توانید در اینجا عملیات اضافی انجام دهید
    console.log("پیامک با موفقیت ارسال شد");
  };

  // تابع دریافت URL تصویر با fallback
  const getImageUrl = (filename) => {
    if (!filename) return null;
    const justFilename = filename.split("/").pop();
    return `http://localhost:5001/children/image/${justFilename}`;
  };

  // باز کردن مودال پیامک باقی‌مانده برای یک کودک
  const openRemainSmsModal = (child) => {
    const finance = childFinanceMap[child.id] || {};
    setRemainModalPayload({ child, finance });
    setIsRemainSmsModalOpen(true);
  };

  // ارسال پیامک باقی‌مانده برای همه کودکان (به صورت تکی)
  const handleBulkSendRemaining = async () => {
    const confirmed = await confirmYesNo({
      title: "ارسال پیامک باقی‌مانده",
      text: "آیا از ارسال پیامک مجموع مبالغ باقیمانده برای همه والدین اطمینان دارید؟",
      confirmText: "بله، ارسال شود",
      cancelText: "لغو",
    });
    if (!confirmed) return;

    try {
      // ارسال دونه‌دونه برای هر پدر و مادر
      const sendJobs = [];
      allChildren.forEach((child) => {
        const fm = childFinanceMap[child.id];
        if (!fm) return;
        if ((fm.totalRemain || 0) <= 0) return;

        const tuition = Number(fm.totalTuitionRemain || 0);
        const variableCost = Number(fm.totalVariableRemain || 0);
        const total = tuition + variableCost;
        const message = `ولی محترم ${child.firstName} ${
          child.lastName
        }\n\nبا سلام و احترام؛ بدین‌وسیله یادآوری می‌شود برای فرزند عزیزتان مبالغ زیر در سامانه مهد کودک آشیانه کودک تسویه نشده است:\n\n- شهریه: ${tuition.toLocaleString(
          "fa-IR"
        )} تومان\n- هزینه‌های متغیر: ${variableCost.toLocaleString(
          "fa-IR"
        )} تومان\n————————————\nمجموع باقیمانده: ${total.toLocaleString(
          "fa-IR"
        )} تومان\n\nبا سپاس و احترام\nمهد کودک آشیانه کودک`;

        if (child.fatherPhone) {
          sendJobs.push(
            api.post("/sms/send-one", { mobile: child.fatherPhone, message })
          );
        }
        if (child.motherPhone) {
          sendJobs.push(
            api.post("/sms/send-one", { mobile: child.motherPhone, message })
          );
        }
      });

      if (sendJobs.length === 0) {
        errorAlert("موردی برای ارسال وجود ندارد");
        return;
      }

      await Promise.allSettled(sendJobs);
      successAlert("ارسال پیامک‌ها با موفقیت پایان یافت");
    } catch (error) {
      console.error("خطا در ارسال گروهی پیامک:", error);
      errorAlert("خطا در ارسال گروهی پیامک");
    }
  };

  return (
    <div className="space-y-6">
     

      {/* بخش کودکان با تولد امروز */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center space-x-3 space-x-reverse mb-6">
          <div className="p-2 bg-pink-100 dark:bg-pink-900 rounded-lg">
            <CakeIcon className="h-6 w-6 text-pink-600 dark:text-pink-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">
              تولدهای امروز
            </h2>
            <p className="text-sm text-gray-600 dark:text-slate-300">
              کودکانی که امروز تولدشان است
            </p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto"></div>
            <p className="text-gray-500 dark:text-slate-400 mt-2">
              در حال بارگذاری...
            </p>
          </div>
        ) : birthdayChildren.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {birthdayChildren.map((child) => (
              <div
                key={child.id}
                className="bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 border border-pink-200 dark:border-pink-700 rounded-xl p-4 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start space-x-4 space-x-reverse">
                  <div className="flex-shrink-0">
                    <div className="relative w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center shadow overflow-hidden">
                      {child.image ? (
                        <img
                          src={getImageUrl(child.image)}
                          alt={`${child.firstName} ${child.lastName}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const sibling = e.currentTarget.nextElementSibling;
                            if (sibling) sibling.classList.remove("hidden");
                          }}
                        />
                      ) : null}
                      <span
                        className={`${
                          child.image ? "hidden" : ""
                        } absolute text-white font-medium text-lg`}
                      >
                        {child.firstName?.charAt(0) || "🎂"}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 truncate">
                      {child.firstName} {child.lastName}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-slate-300">
                      {child.age} ساله - {child.gender}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                      تولد: {child.birthdate}
                    </p>
                    <div className="mt-3">
                      <button
                        onClick={() => handleSendSms(child)}
                        className="inline-flex items-center space-x-2 space-x-reverse px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        <PhoneIcon className="h-4 w-4" />
                        <span>ارسال پیامک تبریک</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <CakeIcon className="h-16 w-16 text-gray-400 dark:text-slate-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">
              هیچ تولدی امروز نیست
            </h3>
            <p className="text-gray-500 dark:text-slate-400">
              امروز هیچ کودکی تولد ندارد
            </p>
          </div>
        )}
      </div>

      {/* بخش اعلانات عمومی - جدول با پیجینیشن */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <BellIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                اعلانات عمومی
              </h3>
              <p className="text-sm text-gray-600 dark:text-slate-300">
                مدیریت پیامک‌های مالی
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 space-x-reverse">
            <select
              style={{ display: "none" }}
              className="px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-sm"
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
            <button
              onClick={handleBulkSendRemaining}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm"
            >
              ارسال تمام باقی مانده ها به والدین
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
            <thead className="bg-gray-50 dark:bg-slate-700/50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300">
                  نام
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300">
                  جمع پرداختی‌ها
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300">
                  باقی مانده شهریه
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300">
                  باقی مانده متغیر
                </th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
              {tableLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-gray-500 dark:text-slate-400"
                  >
                    در حال بارگذاری...
                  </td>
                </tr>
              ) : (
                (() => {
                  const startIndex = (currentPage - 1) * rowsPerPage;
                  const pageRows = allChildren.slice(
                    startIndex,
                    startIndex + rowsPerPage
                  );
                  return pageRows.map((child) => {
                    const fm = childFinanceMap[child.id] || {};
                    return (
                      <tr
                        key={child.id}
                        className="hover:bg-gray-50 dark:hover:bg-slate-700/50"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white">
                              {child.image ? (
                                <img
                                  src={getImageUrl(child.image)}
                                  alt={`${child.firstName} ${child.lastName}`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              ) : (
                                <span className="font-medium">
                                  {child.firstName?.charAt(0) || "👶"}
                                </span>
                              )}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900 dark:text-slate-100">
                                {child.firstName} {child.lastName}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-slate-400">
                                {child.fatherPhone || "-"} |{" "}
                                {child.motherPhone || "-"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-1 rounded-md text-green-700 bg-green-100 dark:text-green-200 dark:bg-green-900/30 text-sm font-medium">
                            {Number(fm.totalPayments || 0).toLocaleString(
                              "fa-IR"
                            )}{" "}
                            تومان
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-slate-100">
                          {Number(fm.totalTuitionRemain || 0).toLocaleString(
                            "fa-IR"
                          )}{" "}
                          تومان
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-slate-100">
                          {Number(fm.totalVariableRemain || 0).toLocaleString(
                            "fa-IR"
                          )}{" "}
                          تومان
                        </td>
                        <td className="px-4 py-3 text-left">
                          <button
                            onClick={() => openRemainSmsModal(child)}
                            className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm"
                          >
                            ارسال پیامک باقی مانده
                          </button>
                        </td>
                      </tr>
                    );
                  });
                })()
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4">
          <div className="text-xs text-gray-500 dark:text-slate-400">
            صفحه {currentPage} از{" "}
            {Math.max(1, Math.ceil(allChildren.length / rowsPerPage))}
          </div>
          <div className="space-x-2 space-x-reverse">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg text-sm disabled:opacity-50"
            >
              قبلی
            </button>
            <button
              onClick={() =>
                setCurrentPage((p) =>
                  Math.min(
                    Math.max(1, Math.ceil(allChildren.length / rowsPerPage)),
                    p + 1
                  )
                )
              }
              disabled={
                currentPage >= Math.ceil(allChildren.length / rowsPerPage)
              }
              className="px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg text-sm disabled:opacity-50"
            >
              بعدی
            </button>
          </div>
        </div>
      </div>

      {/* مودال ارسال پیامک */}
      <SmsSenderModal
        isOpen={isSmsModalOpen}
        onClose={() => setIsSmsModalOpen(false)}
        child={selectedChild}
        onSuccess={handleSmsSuccess}
      />

      {/* مودال ارسال پیامک باقی مانده */}
      <SmsNotigPage
        isOpen={isRemainSmsModalOpen}
        onClose={() => setIsRemainSmsModalOpen(false)}
        data={remainModalPayload}
        onSuccess={() => {}}
      />
    </div>
  );
};

export default Notifications;
