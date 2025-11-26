import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { FiStar } from 'react-icons/fi';

export default function TeacherReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await api.getReviews();
        setReviews(Array.isArray(data) ? data : []);
      } catch (_) {
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Student Reviews</h2>

      {reviews.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <FiStar className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No reviews yet</h3>
          <p className="mt-1 text-sm text-gray-500">Reviews submitted by students will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white shadow rounded-lg overflow-hidden">
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900 line-clamp-1">{r.title}</h3>
                  <div className="flex items-center text-yellow-500">
                    {Array.from({ length: r.rating || 0 }).map((_, i) => (
                      <FiStar key={i} className="w-4 h-4" />
                    ))}
                  </div>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  {new Date(r.createdAt || Date.now()).toLocaleString()} • {r.user?.name || 'Student'}
                </div>
                <p className="mt-2 text-sm text-gray-600 line-clamp-3">{r.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
