import { useState, useEffect } from 'react';
import { FiUser, FiMail, FiEdit2, FiSave, FiX } from 'react-icons/fi';
import { useAuth } from '../../lib/hooks';
import { api } from '../../lib/api';

export default function Profile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    enrollmentNumber: '',
    department: '',
    semester: '',
  });

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!user) return;
      try {
        const me = await api.getProfile();
        if (!mounted) return;
        setFormData({
          name: me?.name || '',
          email: me?.email || '',
          enrollmentNumber: me?.rollNo || '',
          department: me?.department?.name || '',
          semester: me?.semester?.name ? `${me.semester.name}` : '',
        });
      } catch (_e) {
        // leave defaults on error
      }
    };
    load();
    return () => { mounted = false; };
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updated = await api.updateProfile({ name: formData.name, email: formData.email });
      setFormData(prev => ({ ...prev, name: updated.name, email: updated.email }));
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (_e) {
      alert('Failed to update profile');
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Please log in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Profile</h2>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <FiEdit2 className="w-4 h-4 mr-1" />
            Edit Profile
          </button>
        ) : (
          <div className="space-x-2">
            <button
              onClick={() => setIsEditing(false)}
              className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <FiX className="w-4 h-4 mr-1" />
              Cancel
            </button>
            <button
              type="submit"
              form="profile-form"
              className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <FiSave className="w-4 h-4 mr-1" />
              Save Changes
            </button>
          </div>
        )}
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <form id="profile-form" onSubmit={handleSubmit}>
          <div className="px-4 py-5 sm:px-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 h-20 w-20 rounded-full bg-indigo-100 flex items-center justify-center">
                <FiUser className="h-10 w-10 text-indigo-600" />
              </div>
              <div className="ml-4">
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full text-xl font-medium text-gray-900 border-b border-gray-300 focus:border-indigo-500 focus:outline-none"
                    required
                  />
                ) : (
                  <h3 className="text-xl font-medium text-gray-900">{formData.name}</h3>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  {formData.department}
                </p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-200">
            <dl>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500 flex items-center">
                  <FiMail className="mr-2" /> Email
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {isEditing ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  ) : (
                    formData.email
                  )}
                </dd>
              </div>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">
                  Department
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {formData.department}
                </dd>
              </div>
            </dl>
          </div>
        </form>
      </div>
    </div>
  );
}
