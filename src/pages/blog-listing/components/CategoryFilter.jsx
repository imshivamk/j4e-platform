import React from 'react';
import { Tag } from 'lucide-react';

function CategoryFilter({ selectedCategory, onCategoryChange, categoryCounts = {} }) {
  // ✅ Categories from database schema + All option
  const categories = [
    'All',
    'Networking',
    'Business Growth',
    'Marketing',
    'Technology',
    'Leadership'
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Tag className="w-5 h-5" />
        Categories
      </h3>
      <div className="space-y-2">
        {categories?.map((category) => {
          const count = category === 'All' 
            ? Object.values(categoryCounts)?.reduce((sum, val) => sum + val, 0)
            : categoryCounts?.[category] || 0;
            
          return (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              className={`w-full text-left px-4 py-2 rounded-md transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-50 text-blue-600 font-medium' :'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{category}</span>
                {count > 0 && (
                  <span className={`text-sm ${
                    selectedCategory === category ? 'text-blue-600' : 'text-gray-500'
                  }`}>
                    {count}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default CategoryFilter;