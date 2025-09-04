// utils/alerts.js
import Swal from 'sweetalert2';

// تابع کمکی برای دریافت تم فعلی
const getCurrentTheme = () => {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
};

// پیکربندی پایه برای SweetAlert2 با پشتیبانی از تم
const getSwalConfig = (customConfig = {}) => {
  const isDark = getCurrentTheme() === 'dark';
  
  const baseConfig = {
    background: isDark ? '#1e293b' : '#ffffff',
    color: isDark ? '#e2e8f0' : '#374151',
    confirmButtonColor: isDark ? '#a855f7' : '#8b5cf6',
    cancelButtonColor: isDark ? '#475569' : '#475569',
    backdrop: isDark ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.5)',
  };

  return {
    ...baseConfig,
    ...customConfig,
    customClass: {
      container: isDark ? 'dark-swal' : '',
      popup: isDark ? 'dark-swal-popup' : '',
      title: isDark ? 'dark-swal-title' : '',
      content: isDark ? 'dark-swal-content' : '',
      confirmButton: isDark ? 'dark-swal-confirm-button' : '',
      cancelButton: isDark ? 'dark-swal-cancel-button' : '',
      ...customConfig.customClass,
    }
  };
};

// آلرت برای حذف
export const confirmDelete = (onConfirm) => {
  const config = getSwalConfig({
    title: 'آیا مطمئن هستید؟',
    text: "این عمل قابل بازگشت نیست!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'بله، حذف کن!',
    cancelButtonText: 'لغو'
  });

  Swal.fire(config).then((result) => {
    if (result.isConfirmed) {
      onConfirm();
    }
  });
};

// آلرت برای موفقیت
export const successAlert = (message) => {
  const config = getSwalConfig({
    icon: 'success',
    title: 'موفقیت‌آمیز',
    text: message,
    confirmButtonText: 'باشه'
  });

  Swal.fire(config);
};

// آلرت برای خطا
export const errorAlert = (message) => {
  const config = getSwalConfig({
    icon: 'error',
    title: 'خطا',
    text: message,
    confirmButtonText: 'باشه'
  });

  Swal.fire(config);
};

// آلرت سراسری برای خطاهای API
export const globalErrorHandler = (error) => {
  const message = error.response?.data?.message || 'خطایی رخ داده است';
  errorAlert(message);
};

// تایید با بله/خیر با پشتیبانی تم
export const confirmYesNo = async ({ title, text, confirmText = 'بله', cancelText = 'خیر' } = {}) => {
  const config = getSwalConfig({
    title: title || 'آیا مطمئنید؟',
    text: text || '',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
  });
  const result = await Swal.fire(config);
  return result.isConfirmed;
};

// تایید با گرفتن عبارت مشخص
export const confirmWithPhrase = async ({
  title,
  text,
  phrase = 'حذف',
  inputPlaceholder = 'عبارت را وارد کنید',
  confirmText = 'تایید',
  cancelText = 'لغو',
} = {}) => {
  const config = getSwalConfig({
    title: title || 'تایید نهایی',
    text: text || '',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    input: 'text',
    inputPlaceholder,
    inputValidator: (value) => {
      if ((value || '').trim() !== phrase) {
        return `برای ادامه عبارت «${phrase}» را دقیقاً وارد کنید`;
      }
      return undefined;
    },
  });
  const result = await Swal.fire(config);
  return result.isConfirmed;
};

export default Swal;