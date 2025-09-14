import React, { useState } from "react";
import {
  XMarkIcon,
  PhoneIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/outline";
import api from "../../../utils/api";
import { successAlert, errorAlert } from "../../../components/alert/Alert";

const SmsAmountSenderModal = ({ isOpen, onClose, data, onSuccess }) => {
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // متن پیش‌فرض برای درخواست پرداخت
  const defaultMessage = `سلام و احترام\n\nبا سلام و احترام، به اطلاع می‌رسانیم که مبلغ ${Number(
    data?.remainingAmount || 0
  ).toLocaleString("fa-IR")} تومان از ${data?.title || "هزینه"} ${
    data?.child?.firstName
  } ${
    data?.child?.lastName
  } عزیز باقی مانده است.\n\nلطفاً جهت تسویه حساب، هر چه سریع‌تر اقدام فرمایید.\n\nبا تشکر\nمهد کودک آشیانه کودک`;

  React.useEffect(() => {
    if (isOpen && data) {
      setMessage(defaultMessage);
      setSelectedRecipients([]);
    }
  }, [isOpen, data, defaultMessage]);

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
      onSuccess?.();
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
      phone: data?.child?.fatherPhone,
      icon: "👨",
    },
    {
      type: "mother",
      name: "مادر",
      phone: data?.child?.motherPhone,
      icon: "👩",
    },
  ].filter((r) => r.phone);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-600 scrollbar-track-gray-100 dark:scrollbar-track-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="p-2 bg-amber-100 dark:bg-amber-900 rounded-lg">
              <CurrencyDollarIcon className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                ارسال پیامک درخواست پرداخت
              </h3>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                برای {data?.child?.firstName} {data?.child?.lastName}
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
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
            <div className="flex items-center space-x-3 space-x-reverse">
              <CurrencyDollarIcon className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <div>
                <h4 className="font-medium text-amber-800 dark:text-amber-200">
                  مبلغ باقی مانده
                </h4>
                <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">
                  {Number(data?.remainingAmount || 0).toLocaleString("fa-IR")}{" "}
                  تومان
                </p>
                {data?.title && (
                  <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                    برای: {data.title}
                  </p>
                )}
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
                    className="h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded"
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
              rows={8}
              className="w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent dark:bg-slate-700 dark:text-slate-100 resize-none scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-600 scrollbar-track-gray-100 dark:scrollbar-track-slate-800"
              placeholder="متن درخواست پرداخت را وارد کنید..."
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
            className="px-6 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center space-x-2 space-x-reverse"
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

export default SmsAmountSenderModal;
