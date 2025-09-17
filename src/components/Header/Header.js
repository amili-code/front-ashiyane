import React, { useEffect, useState } from "react";
import {
  Bars3Icon,
  UserCircleIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
  PlayIcon,
  PauseIcon,
  PlusIcon,
  MinusIcon,
} from "@heroicons/react/24/outline";

const Header = ({ onMenuClick }) => {
  const [theme, setTheme] = useState("light");
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100); // سطح زوم پیش‌فرض

  useEffect(() => {
    setIsMounted(true);

    // Load theme from localStorage
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      // Use system preference only if no saved theme
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";
      setTheme(systemTheme);
    }

    // Load animations state from localStorage
    const savedAnimations = localStorage.getItem("animationsEnabled");
    if (savedAnimations !== null) {
      setAnimationsEnabled(savedAnimations === "true");
    }

    // دریافت سطح زوم اولیه از localStorage
    const savedZoomLevel = localStorage.getItem("zoomLevel");
    if (savedZoomLevel) {
      setZoomLevel(parseInt(savedZoomLevel));
    }
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    // Apply theme and save to localStorage
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme, isMounted]);

  useEffect(() => {
    if (!isMounted) return;

    // Save animations state to localStorage and apply to document
    localStorage.setItem("animationsEnabled", animationsEnabled.toString());

    if (animationsEnabled) {
      document.documentElement.classList.remove("animations-disabled");
    } else {
      document.documentElement.classList.add("animations-disabled");
    }
  }, [animationsEnabled, isMounted]);

  useEffect(() => {
    if (!isMounted) return;

    // اعمال تغییرات زوم و ذخیره در localStorage
    document.body.style.zoom = `${zoomLevel}%`;
    localStorage.setItem("zoomLevel", zoomLevel.toString());
  }, [zoomLevel, isMounted]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  const toggleAnimations = () => setAnimationsEnabled((prev) => !prev);

  // توابع کنترل زوم
  const zoomIn = () => {
    setZoomLevel((prev) => {
      const newZoom = Math.min(prev + 10, 200); // حداکثر زوم 200%
      return newZoom;
    });
  };

  const zoomOut = () => {
    setZoomLevel((prev) => {
      const newZoom = Math.max(prev - 10, 50); // حداقل زوم 50%
      return newZoom;
    });
  };

  // To prevent hydration mismatch, we wait until component is mounted
  if (!isMounted) {
    return (
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-200/50 dark:border-white/10 sticky top-0 z-40 shadow-lg">
        <div className="px-4 sm:px-5 md:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            {/* Loading skeleton */}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-200/50 dark:border-white/10 sticky top-0 z-40 shadow-lg">
      <div className="px-4 sm:px-5 md:px-6 py-3 sm:py-4">
        <div className="flex items-center justify-between">
          {/* Right side - Menu button */}
          <div className="flex items-center space-x-4 sm:space-x-6">
            <button
              onClick={onMenuClick}
              className="mx-4 p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all duration-200 hover:scale-105 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/20"
            >
              <Bars3Icon className="h-6 w-6" />
            </button>

            <div className="hidden md:flex items-center">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mx-4">
                پنل مدیریت
              </h1>
            </div>
          </div>

          {/* Center - Search */}
          <div className="flex-1 max-w-md mx-4 md:mx-8">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-slate-400" />
              <input
                type="text"
                placeholder="جستجو..."
                className="w-full pr-10 pl-4 py-2 border border-gray-200 dark:border-white/10 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 dark:bg-white/5 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Left side - Controls and Profile */}
          <div className="flex items-center space-x-3 sm:space-x-4 md:space-x-5">
            {/* Zoom Controls */}
            <div className="flex items-center bg-gray-100 dark:bg-white/10 rounded-lg overflow-hidden mx-2">
              <button
                onClick={zoomOut}
                className="p-2 text-gray-700 hover:bg-gray-200 transition-all duration-200 dark:text-slate-100 dark:hover:bg-white/20"
                aria-label="کم کردن زوم"
                disabled={zoomLevel <= 50}
              >
                <MinusIcon className="h-4 w-4" />
              </button>

              <span className="px-2 text-sm text-gray-700 dark:text-slate-100 min-w-[3rem] text-center">
                {zoomLevel}%
              </span>

              <button
                onClick={zoomIn}
                className="p-2 text-gray-700 hover:bg-gray-200 transition-all duration-200 dark:text-slate-100 dark:hover:bg-white/20"
                aria-label="افزودن زوم"
                disabled={zoomLevel >= 200}
              >
                <PlusIcon className="h-4 w-4" />
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="mx-4 p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all duration-200 hover:scale-105 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/20"
              aria-label="تغییر تم"
            >
              {theme === "dark" ? (
                <SunIcon className="h-6 w-6" />
              ) : (
                <MoonIcon className="h-6 w-6" />
              )}
            </button>

            {/* Animations Toggle */}
            <button
              onClick={toggleAnimations}
              className="mx-4 p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all duration-200 hover:scale-105 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/20"
              aria-label={
                animationsEnabled
                  ? "غیرفعال کردن انیمیشن‌ها"
                  : "فعال کردن انیمیشن‌ها"
              }
            >
              {animationsEnabled ? (
                <PlayIcon className="h-6 w-6" />
              ) : (
                <PauseIcon className="h-6 w-6" />
              )}
            </button>

            {/* Profile */}
            <div className="hidden sm:flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-slate-100">
                  مدیر سیستم
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  admin@example.com
                </p>
              </div>
              <div className="relative group">
                <button className="p-1 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 p-0.5 shadow-lg">
                  <UserCircleIcon className="h-8 w-8 text-white" />
                </button>

                {/* Dropdown Menu */}
                <div className="absolute left-0 mt-2 w-48 bg-white/90 dark:bg-slate-800/90 rounded-lg shadow-lg border border-gray-200 dark:border-white/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 backdrop-blur">
                  <div className="py-1">
                    <a
                      href="#"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-slate-100 dark:hover:bg-white/10"
                    >
                      پروفایل
                    </a>
                    <a
                      href="#"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-slate-100 dark:hover:bg-white/10"
                    >
                      تنظیمات
                    </a>
                    <hr className="my-1 border-gray-200 dark:border-white/10" />
                    <a
                      href="#"
                      className="block px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                    >
                      خروج
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
