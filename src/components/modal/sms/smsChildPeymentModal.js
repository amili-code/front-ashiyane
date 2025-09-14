import React, { useState } from "react";
import {
  XMarkIcon,
  PhoneIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/outline";
import api from "../../../utils/api";
import { successAlert, errorAlert } from "../../../components/alert/Alert";

const SmsChildPeymentModal = ({
  isOpen,
  onClose,
  childData,
  childGradle,
  childMoteghayer,
  activeTab,
}) => {
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // تولید متن پیام بر اساس تب فعال
  const generateMessage = React.useCallback(() => {
    if (!childData) return "";

    let message = `سلام و احترام\n\nبا سلام و احترام، به اطلاع می‌رسانیم که وضعیت مالی ${childData.firstName} ${childData.lastName} عزیز به شرح زیر است:\n\n`;

    if (activeTab === "gradle" && childGradle.length > 0) {
      message += "📚 شهریه:\n";
      childGradle.forEach((gradle, index) => {
        const amount = Number(gradle.remainingAmount || 0).toLocaleString(
          "fa-IR"
        );
        const status =
          Number(gradle.remainingAmount) > 0 ? "پرداخت نشده" : "پرداخت شده";
        message += `${index + 1}. مقطع ${
          gradle.grade
        }: ${amount} تومان (${status})\n`;
        message += `   دوره: ${gradle.registerDate} تا ${gradle.endDate}\n\n`;
      });
    }

    if (activeTab === "moteghayer" && childMoteghayer.length > 0) {
      message += "💰 هزینه‌های جانبی:\n";
      childMoteghayer.forEach((moteghayer, index) => {
        const amount = Number(moteghayer.remainingAmount || 0).toLocaleString(
          "fa-IR"
        );
        const status =
          Number(moteghayer.remainingAmount) > 0 ? "پرداخت نشده" : "پرداخت شده";
        message += `${index + 1}. ${
          moteghayer.title
        }: ${amount} تومان (${status})\n`;
      });
      message += "\n";
    }

    // محاسبه مجموع مبلغ باقی مانده
    const totalRemaining = [
      ...childGradle.map((g) => Number(g.remainingAmount || 0)),
      ...childMoteghayer.map((m) => Number(m.remainingAmount || 0)),
    ].reduce((sum, amount) => sum + amount, 0);

    if (totalRemaining > 0) {
      message += `💳 مجموع مبلغ باقی مانده (شهریه + هزینه های جانبی) : ${totalRemaining.toLocaleString(
        "fa-IR"
      )} تومان\n\n`;
      message += "لطفاً جهت تسویه حساب، هر چه سریع‌تر اقدام فرمایید.\n\n";
    } else {
      message += "✅ تمامی هزینه‌ها تسویه شده است.\n\n";
    }

    message += "با تشکر\nمهد کودک آشیانه کودک";

    return message;
  }, [childData, childGradle, childMoteghayer, activeTab]);

  React.useEffect(() => {
    if (isOpen && childData) {
      setMessage(generateMessage());
      setSelectedRecipients([]);
    }
  }, [
    isOpen,
    childData,
    childGradle,
    childMoteghayer,
    activeTab,
    generateMessage,
  ]);

  const handleRecipientToggle = (recipient) => {
    setSelectedRecipients((prev) =>
      prev.includes(recipient)
        ? prev.filter((r) => r !== recipient)
        : [...prev, recipient]
    );
  };

  const handleSendSms = async () => {
    if (selectedRecipients.length === 0) {
      errorAlert("لطفاً حداقل یک گیرنده انتخاب کنید");
      return;
    }

    if (!message.trim()) {
      errorAlert("لطفاً متن پیام را وارد کنید");
      return;
    }

    setIsLoading(true);

    try {
      // ارسال پیامک به هر گیرنده انتخاب شده
      const sendPromises = selectedRecipients.map((recipient) =>
        api.post("/sms/send-one", {
          mobile: recipient.phone,
          message: message,
        })
      );

      await Promise.all(sendPromises);

      successAlert("پیامک‌ها با موفقیت ارسال شدند");
      onClose();
    } catch (error) {
      console.error("خطا در ارسال پیامک:", error);
      errorAlert("خطا در ارسال پیامک. لطفاً دوباره تلاش کنید");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const recipients = [
    {
      type: "father",
      name: "پدر",
      phone: childData?.fatherPhone,
      icon: "👨",
    },
    {
      type: "mother",
      name: "مادر",
      phone: childData?.motherPhone,
      icon: "👩",
    },
  ].filter((r) => r.phone);

  // محاسبه مجموع مبلغ باقی مانده
  const totalRemaining = [
    ...childGradle.map((g) => Number(g.remainingAmount || 0)),
    ...childMoteghayer.map((m) => Number(m.remainingAmount || 0)),
  ].reduce((sum, amount) => sum + amount, 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-600 scrollbar-track-gray-100 dark:scrollbar-track-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              <CurrencyDollarIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                ارسال پیامک وضعیت مالی
              </h3>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                برای {childData?.firstName} {childData?.lastName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <XMarkIcon className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* اطلاعات مبلغ */}
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-4">
            <div className="flex items-center space-x-3 space-x-reverse">
              <CurrencyDollarIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
              <div>
                <h4 className="font-medium text-green-800 dark:text-green-200">
                  مجموع مبلغ باقی مانده
                </h4>
                <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                  {totalRemaining.toLocaleString("fa-IR")} تومان
                </p>
                <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                  {activeTab === "gradle" ? "شهریه" : "هزینه‌های جانبی"}
                </p>
              </div>
            </div>
          </div>

          {/* انتخاب گیرندگان */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-3">
              انتخاب گیرندگان:
            </label>
            <div className="space-y-3">
              {recipients.map((recipient) => (
                <label
                  key={recipient.type}
                  className="flex items-center space-x-3 space-x-reverse p-3 border border-gray-200 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedRecipients.some(
                      (r) => r.type === recipient.type
                    )}
                    onChange={() => handleRecipientToggle(recipient)}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <div className="flex items-center space-x-3 space-x-reverse flex-1">
                    <span className="text-2xl">{recipient.icon}</span>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-slate-100">
                        {recipient.name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-slate-400">
                        {recipient.phone}
                      </div>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* متن پیام */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-3">
              متن پیام:
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={12}
              className="w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-slate-700 dark:text-slate-100 resize-none scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-600 scrollbar-track-gray-100 dark:scrollbar-track-slate-800"
              placeholder="متن وضعیت مالی را وارد کنید..."
            />
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">
              می‌توانید متن پیش‌فرض را تغییر دهید
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 space-x-reverse p-6 border-t border-gray-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200 transition-colors"
            disabled={isLoading}
          >
            انصراف
          </button>
          <button
            onClick={handleSendSms}
            disabled={isLoading || selectedRecipients.length === 0}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center space-x-2 space-x-reverse"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>در حال ارسال...</span>
              </>
            ) : (
              <>
                <PhoneIcon className="h-4 w-4" />
                <span>ارسال پیامک</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SmsChildPeymentModal;
