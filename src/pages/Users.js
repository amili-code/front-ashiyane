import React, { useState, useEffect } from "react";
import {
  UserPlusIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import api from "../utils/api";
import {
  confirmYesNo,
  confirmWithPhrase,
  successAlert,
  errorAlert,
} from "../components/alert/Alert";
import EditChildModal from "../components/modal/EditChildModal";
import AddChildModal from "../components/modal/AddChildModal";
import ChildStatusPeymentModal from "../components/modal/ChildStatusPeymentModal";

const Users = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    firstName: "",
    lastName: "",
    fatherPhone: "",
    motherPhone: "",
    ageMin: "",
    ageMax: "",
  });
  const [sort, setSort] = useState({ key: "firstName", dir: "asc" });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // تابع برای دریافت داده‌ها از API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/children");
      setUsers(response.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("خطا در دریافت اطلاعات کاربران");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users
    .filter((user) => {
      const matchesSearch =
        user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.fatherPhone || "").includes(searchTerm);
      const matchesFilters =
        (filters.firstName
          ? user.firstName
              .toLowerCase()
              .includes(filters.firstName.toLowerCase())
          : true) &&
        (filters.lastName
          ? user.lastName.toLowerCase().includes(filters.lastName.toLowerCase())
          : true) &&
        (filters.fatherPhone
          ? (user.fatherPhone || "").includes(filters.fatherPhone)
          : true) &&
        (filters.motherPhone
          ? (user.motherPhone || "").includes(filters.motherPhone)
          : true) &&
        (filters.ageMin !== ""
          ? Number(user.age) >= Number(filters.ageMin)
          : true) &&
        (filters.ageMax !== ""
          ? Number(user.age) <= Number(filters.ageMax)
          : true);
      return matchesSearch && matchesFilters;
    })
    .sort((a, b) => {
      const { key, dir } = sort;
      const aVal = (a[key] ?? "").toString().toLowerCase();
      const bVal = (b[key] ?? "").toString().toLowerCase();
      if (aVal < bVal) return dir === "asc" ? -1 : 1;
      if (aVal > bVal) return dir === "asc" ? 1 : -1;
      return 0;
    });

  // تابع برای ساخت URL تصویر
  const getImageUrl = (filename) => {
    if (!filename) return "/default-avatar.png";
    const justFilename = filename.split("/").pop();
    return `http://localhost:5001/children/image/${justFilename}`;
  };

  const handleDelete = async (id) => {
    const confirmed = await confirmYesNo({
      title: "آیا مطمئن هستید؟",
      text: "این عمل قابل بازگشت نیست!",
    });
    if (confirmed) {
      const phraseOk = await confirmWithPhrase({
        title: "هشدار حذف نهایی",
        text: "با حذف کودک تمام حساب‌کتاب‌ها و اطلاعات کودک حذف خواهد شد. آیا اطمینان دارید؟ در صورت اطمینان کلمه «حذف» را وارد کنید.",
        phrase: "حذف",
        inputPlaceholder: "حذف",
      });
      if (!phraseOk) return;
      try {
        await api.delete(`/children/${id}`);
        successAlert("کاربر با موفقیت حذف شد");
        fetchUsers();
      } catch (err) {
        console.error("Error deleting user:", err);
        errorAlert("خطا در حذف کاربر");
      }
    }
  };

  const handleEdit = (id) => {
    setSelectedChildId(id);
    setIsEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsEditModalOpen(false);
    setSelectedChildId(null);
  };

  const handleViewStatus = (id) => {
    setSelectedChildId(id);
    setIsStatusModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded relative">
        {error}
        <button
          onClick={fetchUsers}
          className="mt-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">
              مدیریت بچه‌ها
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 mt-2">
              مدیریت و نظارت بر بچه ثبت شده
            </p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="animated-gradient-btn text-white px-6 py-3 rounded-lg flex items-center space-x-2 space-x-reverse"
          >
            <UserPlusIcon className="h-5 w-5" />
            <span>افزودن بچه</span>
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex flex-col gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-slate-400" />
              <input
                type="text"
                placeholder="جستجو در کاربران..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 border border-gray-200 dark:border-white/10 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters((s) => !s)}
              className="px-4 py-2 border border-gray-200 dark:border-white/10 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors duration-200 flex items-center space-x-2 space-x-reverse text-gray-700 dark:text-slate-200"
            >
              <span>{showFilters ? "بستن فیلترها" : "نمایش فیلترها"}</span>
            </button>
          </div>
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 animate-fade-in">
              <input
                type="text"
                placeholder="نام"
                value={filters.firstName}
                onChange={(e) =>
                  setFilters({ ...filters, firstName: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="نام خانوادگی"
                value={filters.lastName}
                onChange={(e) =>
                  setFilters({ ...filters, lastName: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
              />
              <input
                type="tel"
                placeholder="تلفن پدر"
                value={filters.fatherPhone}
                onChange={(e) =>
                  setFilters({ ...filters, fatherPhone: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
              />
              <input
                type="tel"
                placeholder="تلفن مادر"
                value={filters.motherPhone}
                onChange={(e) =>
                  setFilters({ ...filters, motherPhone: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
              />
              <input
                type="number"
                placeholder="حداقل سن"
                value={filters.ageMin}
                onChange={(e) =>
                  setFilters({ ...filters, ageMin: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
              />
              <input
                type="number"
                placeholder="حداکثر سن"
                value={filters.ageMax}
                onChange={(e) =>
                  setFilters({ ...filters, ageMax: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
              />

              <div className="flex items-center gap-3">
                <label className="text-sm text-gray-600 dark:text-slate-300">
                  مرتب‌سازی بر اساس:
                </label>
                <select
                  value={sort.key}
                  onChange={(e) => setSort({ ...sort, key: e.target.value })}
                  className="px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg bg-white/50 dark:bg-white/5 text-gray-900 dark:text-slate-100"
                >
                  <option value="firstName">نام</option>
                  <option value="lastName">نام خانوادگی</option>
                  <option value="age">سن</option>
                  <option value="fatherPhone">تلفن پدر</option>
                  <option value="motherPhone">تلفن مادر</option>
                </select>
                <button
                  onClick={() =>
                    setSort({
                      ...sort,
                      dir: sort.dir === "asc" ? "desc" : "asc",
                    })
                  }
                  className="px-4 py-2 border border-gray-200 dark:border-white/10 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-slate-200"
                >
                  {sort.dir === "asc" ? "صعودی" : "نزولی"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full">
            <thead className="bg-gray-50/80 dark:bg-slate-700/50">
              <tr>
                <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                  کاربر
                </th>
                <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                  سن
                </th>

                <th className="hidden sm:table-cell px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                  تلفن پدر
                </th>
                <th className="hidden sm:table-cell px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                  تلفن مادر
                </th>
                <th className="hidden sm:table-cell px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                  توضیحات
                </th>
                <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white/50 dark:bg-slate-800/50 divide-y divide-gray-200 dark:divide-white/10">
              {filteredUsers.map((user, index) => (
                <tr
                  key={user.id}
                  className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors duration-200"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2 sm:space-x-3 space-x-reverse">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow overflow-hidden">
                        <img
                          src={getImageUrl(user.image)}
                          alt={user.firstName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "flex";
                          }}
                        />
                        <span className="text-white font-medium text-xs sm:text-sm absolute">
                          {getImageUrl(user.image)
                            ? ""
                            : user.firstName?.charAt(0) || "U"}
                        </span>
                      </div>
                      <div>
                        <div className="text-xs sm:text-sm font-medium text-gray-900 dark:text-slate-100 mx-2">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mx-2">
                          {user.birthdate}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                      {user.age} سال
                    </span>
                  </td>

                  <td className="hidden sm:table-cell px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-slate-400">
                    {user.fatherPhone}
                  </td>
                  <td className="hidden sm:table-cell px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-slate-400">
                    {user.motherPhone}
                  </td>
                  <td className="hidden sm:table-cell px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-slate-400">
                    {user.description}
                  </td>
                  <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <button
                        onClick={() => handleViewStatus(user.id)}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900 transition-colors duration-200"
                        title="مشاهده وضعیت پرداخت‌ها"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(user.id)}
                        className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900 transition-colors duration-200"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900 transition-colors duration-200"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      <EditChildModal
        childId={selectedChildId}
        isOpen={isEditModalOpen}
        onClose={handleCloseModal}
        onSaved={fetchUsers}
      />

      {/* Add Modal */}
      <AddChildModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSaved={fetchUsers}
      />

      {/* Status Modal */}
      <ChildStatusPeymentModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        childId={selectedChildId}
      />
    </div>
  );
};

export default Users;
