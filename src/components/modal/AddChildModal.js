import React, { useEffect, useMemo, useState } from 'react';
import api from '../../utils/api';
import { successAlert, errorAlert, confirmYesNo } from '../../components/alert/Alert';

const StepIndicator = ({ currentStep }) => {
  const steps = [
    { id: 1, label: 'اطلاعات پایه' },
    { id: 2, label: 'جزئیات تکمیلی' },
    { id: 3, label: 'تایید نهایی' },
  ];

  return (
    <div className="flex items-center mb-6 select-none">
      {steps.map((s, idx) => {
        const active = currentStep === s.id;
        const done = currentStep > s.id;
        return (
          <div key={s.id} className="flex items-center w-full">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold border transition-all duration-200 ${
              active
                ? 'bg-primary-500 text-white border-primary-500'
                : done
                ? 'bg-green-500 text-white border-green-500'
                : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-200 border-gray-300 dark:border-slate-600'
            }`}>
              {done ? '✓' : s.id}
            </div>
            <div className="mx-2 text-xs sm:text-sm text-gray-600 dark:text-slate-300 whitespace-nowrap">{s.label}</div>
            {idx < steps.length - 1 && (
              <div className={`flex-1 h-1 rounded ${
                currentStep > s.id ? 'bg-green-500' : 'bg-gray-200 dark:bg-slate-700'
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
};

// Helpers
const toEnglishDigits = (str = '') => str.replace(/[\u06F0-\u06F9\u0660-\u0669]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[\u200e\u200f]/g, '');
const isValidJalaliDate = (val) => /^\d{4}\/\d{2}\/\d{2}$/.test(toEnglishDigits(val || ''));
const getTodayJalali = () => {
  try {
    const p = new Date().toLocaleDateString('fa-IR-u-ca-persian');
    const en = toEnglishDigits(p).replaceAll('-', '/').replaceAll(' ', '');
    // Ensure YYYY/MM/DD with zero pads
    const parts = en.split('/');
    if (parts.length === 3) {
      const [y, m, d] = parts;
      return `${y.padStart(4, '0')}/${m.padStart(2, '0')}/${d.padStart(2, '0')}`;
    }
    return en;
  } catch {
    return '';
  }
};

const formatAmountWithCommas = (val) => {
  const onlyDigits = toEnglishDigits(String(val || '')).replace(/[^0-9]/g, '');
  return onlyDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const toPersianDigits = (str = '') => String(str).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

// Very simple number-to-words (toman) for up to billions
const smallNumbers = ['صفر','یک','دو','سه','چهار','پنج','شش','هفت','هشت','نه','ده','یازده','دوازده','سیزده','چهارده','پانزده','شانزده','هفده','هجده','نوزده'];
const tens = ['','', 'بیست','سی','چهل','پنجاه','شصت','هفتاد','هشتاد','نود'];
const hundreds = ['','صد','دویست','سیصد','چهارصد','پانصد','ششصد','هفتصد','هشتصد','نهصد'];
const chunkToWords = (n) => {
  n = Number(n);
  if (n === 0) return '';
  const parts = [];
  if (n >= 100) { parts.push(hundreds[Math.floor(n/100)]); n %= 100; }
  if (n >= 20) { parts.push(tens[Math.floor(n/10)]); n %= 10; }
  if (n > 0 && n < 20) { parts.push(smallNumbers[n]); }
  else if (n > 0) { parts.push(smallNumbers[n]); }
  return parts.join(' و ');
};
const numberToPersianWords = (num) => {
  num = Number(num);
  if (!isFinite(num)) return '';
  if (num === 0) return 'صفر';
  const units = ['','هزار','میلیون','میلیارد'];
  const parts = [];
  let i = 0;
  while (num > 0 && i < units.length) {
    const chunk = num % 1000; 
    if (chunk) {
      const words = chunkToWords(chunk);
      parts.unshift(words + (units[i] ? ' ' + units[i] : ''));
    }
    num = Math.floor(num / 1000);
    i++;
  }
  return parts.filter(Boolean).join(' و ');
};

const AddChildModal = ({ isOpen, onClose, onSaved }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [createdChildId, setCreatedChildId] = useState(null);
  const [createdChildGradeId, setCreatedChildGradeId] = useState(null);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    gender: 'مرد',
    fatherPhone: '',
    motherPhone: '',
    age: '',
    birthdate: '',
    address: '',
    description: '',
    image: null,
  });

  const [gradeForm, setGradeForm] = useState({
    registerDate: '',
    endDate: '',
    grade: 'نوباوه',
    remainingAmount: '', // rials
  });

  const [paymentForm, setPaymentForm] = useState({
    title: '',
    amount: '', // rials
    paymentDate: '',
    paymentTime: '',
    paymentType: 'نقدی',
    status: 'برداشت شده',
    dueDate: '',
  });

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(1);
      setSubmitting(false);
      setForm({
        firstName: '',
        lastName: '',
        gender: 'مرد',
        fatherPhone: '',
        motherPhone: '',
        age: '',
        birthdate: '',
        address: '',
        description: '',
        image: null,
      });
    }
  }, [isOpen]);

  const canSubmitStep1 = useMemo(() => {
    const phoneRegex = /^09\d{9}$/;
    const fatherOk = phoneRegex.test(toEnglishDigits(form.fatherPhone));
    const motherOk = phoneRegex.test(toEnglishDigits(form.motherPhone));
    const ageOk = String(form.age).trim() !== '';
    const basicOk = form.firstName.trim() !== '' && form.lastName.trim() !== '';
    return basicOk && ageOk && fatherOk && motherOk;
  }, [form]);

  const validateImage = (file) =>
    new Promise((resolve, reject) => {
      if (!file) return reject('فایل تصویر انتخاب نشده است');
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
        return reject('فقط تصاویر JPEG/PNG/WEBP مجاز است');
      }
      const maxSizeMB = 3;
      if (file.size > maxSizeMB * 1024 * 1024) {
        return reject(`حجم تصویر حداکثر ${maxSizeMB}MB باشد`);
      }
      const img = new Image();
      img.onload = () => {
        const { width, height } = img;
        if (width < 300 || height < 300) {
          reject('حداقل ابعاد تصویر 300x300 پیکسل است');
        } else if (width > 4000 || height > 4000) {
          reject('حداکثر ابعاد تصویر 4000x4000 پیکسل است');
        } else {
          resolve();
        }
      };
      img.onerror = () => reject('عدم امکان خواندن تصویر');
      img.src = URL.createObjectURL(file);
    });

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await validateImage(file);
      setForm((p) => ({ ...p, image: file }));
      successAlert('تصویر معتبر است');
    } catch (msg) {
      setForm((p) => ({ ...p, image: null }));
      errorAlert(String(msg));
      e.target.value = '';
    }
  };

  const submitStep1 = async () => {
    if (!canSubmitStep1) {
      errorAlert('لطفاً فیلدهای ضروری را تکمیل کنید');
      return;
    }
    try {
      setSubmitting(true);
      if (form.image instanceof File) {
        await validateImage(form.image);
      }
      const fd = new FormData();
      fd.append('firstName', form.firstName);
      fd.append('lastName', form.lastName);
      fd.append('gender', form.gender);
      fd.append('fatherPhone', form.fatherPhone);
      fd.append('motherPhone', form.motherPhone);
      fd.append('age', String(form.age));
      fd.append('birthdate', form.birthdate);
      fd.append('address', form.address);
      fd.append('description', form.description);
      if (form.image instanceof File) {
        fd.append('image', form.image);
      }

      const response = await api.post('/children', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const childId = response?.data?.id;
      setCreatedChildId(childId || null);
      successAlert('مرحله اول با موفقیت ثبت شد');
      const wantsGrade = await confirmYesNo({ title: 'مقطع ثبت‌نامی کودک تعیین شود؟' });
      if (wantsGrade) {
        setCurrentStep(2);
      } else {
        if (onSaved) onSaved();
        onClose();
      }
    } catch (err) {
      console.error(err);
      errorAlert('ثبت مرحله اول با خطا مواجه شد');
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmitStep2 = useMemo(() => {
    return (
      isValidJalaliDate(gradeForm.registerDate) &&
      isValidJalaliDate(gradeForm.endDate) &&
      ['شیرخوار','نوباوه','پیش یک','پیش دو'].includes(gradeForm.grade) &&
      toEnglishDigits(gradeForm.remainingAmount).replace(/[^0-9]/g,'') !== '' &&
      createdChildId
    );
  }, [gradeForm, createdChildId]);

  const submitStep2 = async () => {
    if (!canSubmitStep2) {
      errorAlert('لطفاً فیلدهای مرحله ۲ را صحیح تکمیل کنید');
      return;
    }
    try {
      setSubmitting(true);
      const payload = {
        registerDate: toEnglishDigits(gradeForm.registerDate),
        endDate: toEnglishDigits(gradeForm.endDate),
        grade: gradeForm.grade,
        remainingAmount: Number(toEnglishDigits(gradeForm.remainingAmount).replace(/[^0-9]/g,'')),
        childId: createdChildId,
      };
      const res = await api.post('/gradle', payload);
      const childGradeId = res?.data?.id;
      setCreatedChildGradeId(childGradeId || null);
      successAlert('مقطع با موفقیت ثبت شد');
      const wantsPayment = await confirmYesNo({ title: 'پرداختی برای این کودک ثبت شود؟' });
      if (wantsPayment) {
        setCurrentStep(3);
      } else {
        if (onSaved) onSaved();
        onClose();
      }
    } catch (e) {
      console.error(e);
      errorAlert('ثبت مقطع با خطا مواجه شد');
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmitStep3 = useMemo(() => {
    return (
      paymentForm.title.trim() !== '' &&
      toEnglishDigits(paymentForm.amount).replace(/[^0-9]/g,'') !== '' &&
      isValidJalaliDate(paymentForm.paymentDate) &&
      /^\d{2}:\d{2}$/.test(toEnglishDigits(paymentForm.paymentTime)) &&
      ['نقدی','چک'].includes(paymentForm.paymentType) &&
      ['برداشت شده','در انتظار برداشت','پرداخت نشده'].includes(paymentForm.status) &&
      isValidJalaliDate(paymentForm.dueDate) &&
      createdChildId && createdChildGradeId
    );
  }, [paymentForm, createdChildId, createdChildGradeId]);

  const submitStep3 = async () => {
    if (!canSubmitStep3) {
      errorAlert('لطفاً فیلدهای مرحله ۳ را صحیح تکمیل کنید');
      return;
    }
    try {
      setSubmitting(true);
      const payload = {
        title: paymentForm.title,
        amount: Number(toEnglishDigits(paymentForm.amount).replace(/[^0-9]/g,'')),
        paymentDate: toEnglishDigits(paymentForm.paymentDate),
        paymentTime: toEnglishDigits(paymentForm.paymentTime),
        paymentType: paymentForm.paymentType,
        status: paymentForm.status,
        dueDate: toEnglishDigits(paymentForm.dueDate),
        childId: createdChildId,
        childGradeId: createdChildGradeId,
      };
      await api.post('/payment', payload);
      successAlert('پرداخت با موفقیت ثبت شد');
      if (onSaved) onSaved();
      onClose();
    } catch (e) {
      console.error(e);
      errorAlert('ثبت پرداخت با خطا مواجه شد');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-gray-200/60 dark:border-white/10 w-[96vw] md:w-[720px] max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">افزودن کودک</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200 text-2xl">×</button>
          </div>

          <StepIndicator currentStep={currentStep} />

          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">نام</label>
                  <input type="text" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">نام خانوادگی</label>
                  <input type="text" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">سن</label>
                  <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">جنسیت</label>
                  <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2">
                    <option value="مرد">مرد</option>
                    <option value="زن">زن</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">تلفن پدر</label>
                  <input type="tel" value={form.fatherPhone} onChange={(e) => setForm({ ...form, fatherPhone: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                  {form.fatherPhone && !/^09\d{9}$/.test(toEnglishDigits(form.fatherPhone)) && (
                    <div className="text-xs text-red-500 mt-1">شماره باید 11 رقم و با 09 شروع شود</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">تلفن مادر</label>
                  <input type="tel" value={form.motherPhone} onChange={(e) => setForm({ ...form, motherPhone: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                  {form.motherPhone && !/^09\d{9}$/.test(toEnglishDigits(form.motherPhone)) && (
                    <div className="text-xs text-red-500 mt-1">شماره باید 11 رقم و با 09 شروع شود</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">تاریخ تولد</label>
                  <input type="text" placeholder="مثال: 1390/12/01" value={form.birthdate} onChange={(e) => setForm({ ...form, birthdate: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">آدرس</label>
                  <textarea rows="2" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">توضیحات</label>
                  <textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">تصویر (اختیاری - حداقل 300x300 در صورت انتخاب)</label>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button onClick={onClose} className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 dark:bg-slate-600 dark:text-slate-100">انصراف</button>
                <button disabled={submitting || !canSubmitStep1} onClick={submitStep1} className="animated-gradient-btn disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg">ذخیره و ادامه</button>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">تاریخ شروع ثبت‌نام</label>
                  <div className="flex gap-2">
                    <input type="text" placeholder="YYYY/MM/DD" value={gradeForm.registerDate} onChange={(e)=> setGradeForm({...gradeForm, registerDate: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                    <button type="button" onClick={()=> setGradeForm({...gradeForm, registerDate: getTodayJalali()})} className="px-3 py-2 border rounded-md text-sm dark:border-slate-600">تاریخ امروز</button>
                  </div>
                  {!isValidJalaliDate(gradeForm.registerDate) && gradeForm.registerDate && (
                    <div className="text-xs text-red-500 mt-1">فرمت تاریخ نامعتبر است (YYYY/MM/DD)</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">تاریخ پایان</label>
                  <div className="flex gap-2">
                    <input type="text" placeholder="YYYY/MM/DD" value={gradeForm.endDate} onChange={(e)=> setGradeForm({...gradeForm, endDate: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                    <button type="button" onClick={()=> setGradeForm({...gradeForm, endDate: getTodayJalali()})} className="px-3 py-2 border rounded-md text-sm dark:border-slate-600">تاریخ امروز</button>
                  </div>
                  {!isValidJalaliDate(gradeForm.endDate) && gradeForm.endDate && (
                    <div className="text-xs text-red-500 mt-1">فرمت تاریخ نامعتبر است (YYYY/MM/DD)</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">مقطع</label>
                  <select value={gradeForm.grade} onChange={(e)=> setGradeForm({...gradeForm, grade: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2">
                    <option value="شیرخوار">شیرخوار</option>
                    <option value="نوباوه">نوباوه</option>
                    <option value="پیش یک">پیش یک</option>
                    <option value="پیش دو">پیش دو</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">مبلغ باقیمانده (ریال)</label>
                  <input type="text" inputMode="numeric" value={formatAmountWithCommas(gradeForm.remainingAmount)} onChange={(e)=> setGradeForm({...gradeForm, remainingAmount: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                  <div className="text-xs text-gray-600 dark:text-slate-300 mt-1">
                    {toPersianDigits(formatAmountWithCommas(gradeForm.remainingAmount || 0))} ریال
                  </div>
                  {(() => {
                    const rials = Number(toEnglishDigits(gradeForm.remainingAmount).replace(/[^0-9]/g,'')) || 0;
                    const tomans = Math.floor(rials / 10);
                    const words = numberToPersianWords(tomans);
                    return (
                      <div className="text-xs text-gray-600 dark:text-slate-300 mt-0.5">{toPersianDigits(tomans)} تومان — به حروف: {words ? words + ' تومان' : ''}</div>
                    );
                  })()}
                </div>
              </div>
              <div className="flex justify-between gap-2 mt-6">
                <button onClick={()=> setCurrentStep(1)} className="px-4 py-2 border rounded-md dark:border-slate-600">بازگشت</button>
                <div className="flex gap-2">
                  <button onClick={onClose} className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 dark:bg-slate-600 dark:text-slate-100">انصراف</button>
                  <button disabled={submitting || !canSubmitStep2} onClick={submitStep2} className="animated-gradient-btn disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg">ثبت مقطع</button>
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">عنوان</label>
                  <input type="text" value={paymentForm.title} onChange={(e)=> setPaymentForm({...paymentForm, title: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">مبلغ (ریال)</label>
                  <input type="text" inputMode="numeric" value={formatAmountWithCommas(paymentForm.amount)} onChange={(e)=> setPaymentForm({...paymentForm, amount: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                  <div className="text-xs text-gray-600 dark:text-slate-300 mt-1">{toPersianDigits(formatAmountWithCommas(paymentForm.amount || 0))} ریال</div>
                  {(() => {
                    const rials = Number(toEnglishDigits(paymentForm.amount).replace(/[^0-9]/g,'')) || 0;
                    const tomans = Math.floor(rials / 10);
                    const words = numberToPersianWords(tomans);
                    return (
                      <div className="text-xs text-gray-600 dark:text-slate-300 mt-0.5">{toPersianDigits(tomans)} تومان — به حروف: {words ? words + ' تومان' : ''}</div>
                    );
                  })()}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">تاریخ پرداخت</label>
                  <div className="flex gap-2">
                    <input type="text" placeholder="YYYY/MM/DD" value={paymentForm.paymentDate} onChange={(e)=> setPaymentForm({...paymentForm, paymentDate: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                    <button type="button" onClick={()=> setPaymentForm({...paymentForm, paymentDate: getTodayJalali()})} className="px-3 py-2 border rounded-md text-sm dark:border-slate-600">تاریخ امروز</button>
                  </div>
                  {!isValidJalaliDate(paymentForm.paymentDate) && paymentForm.paymentDate && (
                    <div className="text-xs text-red-500 mt-1">فرمت تاریخ نامعتبر است (YYYY/MM/DD)</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">ساعت پرداخت</label>
                  <div className="flex gap-2">
                    <input type="text" placeholder="HH:MM" value={paymentForm.paymentTime} onChange={(e)=> setPaymentForm({...paymentForm, paymentTime: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                    <button type="button" onClick={()=> {
                      const d = new Date();
                      const hh = String(d.getHours()).padStart(2,'0');
                      const mm = String(d.getMinutes()).padStart(2,'0');
                      setPaymentForm({...paymentForm, paymentTime: `${hh}:${mm}`});
                    }} className="px-3 py-2 border rounded-md text-sm dark:border-slate-600">ساعت اکنون</button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">نوع پرداخت</label>
                  <select value={paymentForm.paymentType} onChange={(e)=> setPaymentForm({...paymentForm, paymentType: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2">
                    <option value="نقدی">نقدی</option>
                    <option value="چک">چک</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">وضعیت</label>
                  <select value={paymentForm.status} onChange={(e)=> setPaymentForm({...paymentForm, status: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2">
                    <option value="برداشت شده">برداشت شده</option>
                    <option value="در انتظار برداشت">در انتظار برداشت</option>
                    <option value="پرداخت نشده">پرداخت نشده</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">تاریخ سررسید</label>
                  <div className="flex gap-2">
                    <input type="text" placeholder="YYYY/MM/DD" value={paymentForm.dueDate} onChange={(e)=> setPaymentForm({...paymentForm, dueDate: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2" />
                    <button type="button" onClick={()=> setPaymentForm({...paymentForm, dueDate: getTodayJalali()})} className="px-3 py-2 border rounded-md text-sm dark:border-slate-600">تاریخ امروز</button>
                  </div>
                  {!isValidJalaliDate(paymentForm.dueDate) && paymentForm.dueDate && (
                    <div className="text-xs text-red-500 mt-1">فرمت تاریخ نامعتبر است (YYYY/MM/DD)</div>
                  )}
                </div>
              </div>
              <div className="flex justify-between gap-2 mt-6">
                <button onClick={()=> setCurrentStep(2)} className="px-4 py-2 border rounded-md dark:border-slate-600">بازگشت</button>
                <div className="flex gap-2">
                  <button onClick={onClose} className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 dark:bg-slate-600 dark:text-slate-100">انصراف</button>
                  <button disabled={submitting || !canSubmitStep3} onClick={submitStep3} className="animated-gradient-btn disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg">ثبت پرداخت</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddChildModal;

