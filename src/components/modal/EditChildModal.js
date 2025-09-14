import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { successAlert, errorAlert } from '../../components/alert/Alert';

const EditChildModal = ({ childId, isOpen, onClose, onSaved }) => {
  const [childData, setChildData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [newImage, setNewImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const toEnglishDigits = (str = '') => String(str).replace(/[\u06F0-\u06F9\u0660-\u0669]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const phoneOk = (val) => /^09\d{9}$/.test(toEnglishDigits(val || ''));

  const fetchChildData = useCallback(async () => {
    if (!childId) return;
    
    try {
      setLoading(true);
      const response = await api.get(`/children/${childId}`);
      setChildData(response.data);
    } catch (error) {
      console.error('Error fetching child data:', error);
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    if (isOpen && childId) {
      fetchChildData();
    }
  }, [isOpen, childId, fetchChildData]);

  const handleSave = async () => {
    if (!childId || !childData) return;

    try {
      // Always send as multipart/form-data to match backend expectation (multer + DTO)
      const fd = new FormData();
      fd.append('firstName', childData.firstName || '');
      fd.append('lastName', childData.lastName || '');
      fd.append('gender', childData.gender || '');
      fd.append('fatherPhone', childData.fatherPhone || '');
      fd.append('motherPhone', childData.motherPhone || '');
      fd.append('age', String(childData.age ? Number(childData.age) : 0));
      fd.append('birthdate', childData.birthdate || '');
      fd.append('address', childData.address || '');
      fd.append('description', childData.description || '');

      // If user selected a new image, attach it
      if (newImage instanceof File) {
        fd.append('image', newImage);
      }

      // If user requested image removal, call dedicated endpoint first
      if (removeImage) {
        await api.delete(`/children/image/${childId}`);
      }

      await api.put(`/children/${childId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      successAlert('اطلاعات با موفقیت ذخیره شد');
      if (onSaved) onSaved();
      onClose();
    } catch (error) {
      console.error('Error updating child data:', error);
      errorAlert('ذخیره اطلاعات با خطا مواجه شد');
    }
  };

  // Image helpers
  const getImageUrl = (filename) => {
    if (!filename) return '';
    const justFilename = String(filename).split('/').pop();
    return `http://localhost:5001/children/image/${justFilename}`;
  };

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
      setNewImage(file);
      setRemoveImage(false);
      successAlert('تصویر جدید انتخاب شد. با ذخیره اعمال می‌شود');
    } catch (msg) {
      setNewImage(null);
      errorAlert(String(msg));
      e.target.value = '';
    }
  };

  const handleRemoveImage = () => {
    setNewImage(null);
    setRemoveImage(true);
    successAlert('تصویر برای حذف علامت‌گذاری شد. با ذخیره اعمال می‌شود');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-gray-200/60 dark:border-white/10 w-[92vw] md:w-[640px] max-h-[80vh] overflow-y-auto custom-scrollbar animate-fade-in">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">
              ویرایش اطلاعات کودک
            </h2>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200 text-2xl"
            >
              ×
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500"></div>
            </div>
          ) : childData ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                    نام
                  </label>
                  <input
                    type="text"
                    value={childData.firstName || ''}
                    onChange={(e) => setChildData({...childData, firstName: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                    نام خانوادگی
                  </label>
                  <input
                    type="text"
                    value={childData.lastName || ''}
                    onChange={(e) => setChildData({...childData, lastName: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                    سن
                  </label>
                  <input
                    type="number"
                    value={childData.age || ''}
                    onChange={(e) => setChildData({...childData, age: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                    تاریخ تولد
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: 1390/12/01"
                    value={childData.birthdate || ''}
                    onChange={(e) => setChildData({ ...childData, birthdate: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                    جنسیت
                  </label>
                  <select
                    value={childData.gender || ''}
                    onChange={(e) => setChildData({...childData, gender: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2"
                  >
                    <option value="مرد">مرد</option>
                    <option value="زن">زن</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                    تلفن پدر
                  </label>
                  <input
                    type="tel"
                    value={childData.fatherPhone || ''}
                    onChange={(e) => setChildData({...childData, fatherPhone: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2"
                  />
                  {childData.fatherPhone && !phoneOk(childData.fatherPhone) && (
                    <div className="text-xs text-red-500 mt-1">شماره باید 11 رقم و با 09 شروع شود</div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                    تلفن مادر
                  </label>
                  <input
                    type="tel"
                    value={childData.motherPhone || ''}
                    onChange={(e) => setChildData({...childData, motherPhone: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2"
                  />
                  {childData.motherPhone && !phoneOk(childData.motherPhone) && (
                    <div className="text-xs text-red-500 mt-1">شماره باید 11 رقم و با 09 شروع شود</div>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                  تصویر کودک
                </label>
                <div className="mt-2 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center relative">
                    {(!removeImage && (newImage || childData.image)) ? (
                      <img 
                        src={newImage ? URL.createObjectURL(newImage) : getImageUrl(childData.image)} 
                        alt={childData.firstName} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const fallback = e.currentTarget.nextSibling;
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <span className="text-white absolute" style={{display: (!removeImage && (newImage || childData?.image)) ? 'none' : 'flex'}}>
                      {childData.firstName?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer px-3 py-2 border border-gray-200 dark:border-white/10 rounded-md hover:bg-gray-50 dark:hover:bg-white/5 text-sm text-gray-700 dark:text-slate-200">
                      تعویض/افزودن تصویر
                      <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                    </label>
                    {(newImage || childData.image) && (
                      <button type="button" onClick={handleRemoveImage} className="px-3 py-2 border border-red-300 text-red-600 rounded-md hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-900/20 text-sm">
                        حذف تصویر
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                  آدرس
                </label>
                <textarea
                  value={childData.address || ''}
                  onChange={(e) => setChildData({...childData, address: e.target.value})}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2"
                  rows="3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                  توضیحات
                </label>
                <textarea
                  value={childData.description || ''}
                  onChange={(e) => setChildData({...childData, description: e.target.value})}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600 p-2"
                  rows="3"
                />
              </div>
              
              <div className="flex justify-end space-x-2 space-x-reverse mt-6">
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 dark:bg-slate-600 dark:text-slate-100 mx-4"
                >
                  لغو
                </button>
                <button
                  onClick={handleSave}
                  className="animated-gradient-btn text-white px-6 py-1 rounded-lg flex items-center mx-4 space-x-reverse "
                >
                  ذخیره
                </button>
              </div>
            </div>
          ) : (
            <p className="text-center text-red-500">خطا در دریافت اطلاعات</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditChildModal;