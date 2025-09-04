import React from 'react';
import { ShoppingBagIcon, PlusIcon } from '@heroicons/react/24/outline';

const Products = () => {
  const products = [
    { id: 1, name: 'محصول اول', price: '150,000', stock: 25, category: 'الکترونیک' },
    { id: 2, name: 'محصول دوم', price: '200,000', stock: 10, category: 'پوشاک' },
    { id: 3, name: 'محصول سوم', price: '75,000', stock: 50, category: 'کتاب' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">مدیریت محصولات</h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 mt-2">مدیریت و نظارت بر محصولات</p>
          </div>
          <button className="animated-gradient-btn text-white px-6 py-3 rounded-lg flex items-center space-x-2 space-x-reverse">
            <PlusIcon className="h-5 w-5" />
            <span>افزودن محصول</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product, index) => (
          <div key={product.id} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/50 dark:border-white/10 p-6 card-hover">
            <div className="flex items-center justify-between mb-4">
              <ShoppingBagIcon className="h-8 w-8 text-primary-600 dark:text-primary-400" />
              <span className="text-sm text-gray-500 dark:text-slate-400">{product.category}</span>
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">{product.name}</h3>
            <p className="text-xl sm:text-2xl font-bold text-primary-600 dark:text-primary-400 mb-2">{product.price} تومان</p>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-300">موجودی: {product.stock} عدد</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Products;
