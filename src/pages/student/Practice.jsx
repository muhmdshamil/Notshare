import { useState } from 'react';
import { FiBookOpen } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

export default function Practice() {
  const [activeTab, setActiveTab] = useState('mcq');
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <h2 className="text-2xl font-bold text-gray-900">Practice</h2>
      </div>
      
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex -mb-px space-x-8">
          <button
            onClick={() => setActiveTab('mcq')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'mcq'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Multiple Choice
          </button>
          <button
            onClick={() => setActiveTab('coding')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'coding'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Coding Challenges
          </button>
        </nav>
      </div>
      
      {/* Tab Content */}
      <div className="py-6">
        {activeTab === 'mcq' ? (
          <div className="p-6 bg-white rounded-lg shadow">
            <div className="text-center">
              <FiBookOpen className="w-12 h-12 mx-auto text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">No practice questions available</h3>
              <p className="mt-1 text-sm text-gray-500">
                Check back later for practice questions.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-6 bg-white rounded-lg shadow">
            <div className="text-center">
              <FiBookOpen className="w-12 h-12 mx-auto text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">No coding challenges available</h3>
              <p className="mt-1 text-sm text-gray-500">
                Check back later for coding challenges.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
