import { useState, useEffect } from 'react';
import { FiUpload, FiFile, FiX, FiCheck, FiAlertCircle } from 'react-icons/fi';
import { api } from '../../lib/api';

export default function UploadMaterial() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    fileType: 'document',
    isPublic: false
  });
  const [uploadStatus, setUploadStatus] = useState({
    success: null,
    message: ''
  });

  // Fetch teacher's courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await api.get('/teacher/courses');
        setCourses(data || []);
        // Set the first course as default if available
        if (data?.length > 0) {
          setFormData(prev => ({
            ...prev,
            courseId: data[0].id
          }));
        }
      } catch (error) {
        console.error('Error fetching courses:', error);
      }
    };

    fetchCourses();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      // Auto-set title from filename if title is empty
      if (!formData.title) {
        const fileName = file.name.replace(/\.[^/.]+$/, ''); // Remove file extension
        setFormData(prev => ({
          ...prev,
          title: fileName
        }));
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedFile) {
      setUploadStatus({
        success: false,
        message: 'Please select a file to upload.'
      });
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append('file', selectedFile);
    formDataToSend.append('title', formData.title);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('courseId', formData.courseId);
    formDataToSend.append('fileType', formData.fileType);
    formDataToSend.append('isPublic', formData.isPublic);

    try {
      setIsUploading(true);
      setUploadProgress(0);
      setUploadStatus({ success: null, message: '' });

      const response = await api.upload('/materials', formDataToSend, {
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(progress);
        },
      });

      setUploadStatus({
        success: true,
        message: 'File uploaded successfully!'
      });
      
      // Reset form
      setSelectedFile(null);
      setFormData({
        title: '',
        description: '',
        courseId: courses[0]?.id || '',
        fileType: 'document',
        isPublic: false
      });
      document.getElementById('file-upload').value = '';
      
    } catch (error) {
      console.error('Error uploading file:', error);
      setUploadStatus({
        success: false,
        message: error.response?.data?.message || 'Failed to upload file. Please try again.'
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    document.getElementById('file-upload').value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Upload Study Material</h2>
        <p className="mt-1 text-sm text-gray-500">
          Share notes, assignments, or other materials with your students.
        </p>
      </div>

      {uploadStatus.message && (
        <div
          className={`rounded-md p-4 ${
            uploadStatus.success 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-red-50 border border-red-200'
          }`}
        >
          <div className="flex">
            <div className="flex-shrink-0">
              {uploadStatus.success ? (
                <FiCheck className="h-5 w-5 text-green-400" />
              ) : (
                <FiAlertCircle className="h-5 w-5 text-red-400" />
              )}
            </div>
            <div className="ml-3">
              <p className={`text-sm font-medium ${
                uploadStatus.success ? 'text-green-800' : 'text-red-800'
              }`}>
                {uploadStatus.message}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 md:mt-0">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="grid grid-cols-6 gap-6">
                <div className="col-span-6 sm:col-span-4">
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    id="title"
                    required
                    value={formData.title}
                    onChange={handleInputChange}
                    className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>

                <div className="col-span-6 sm:col-span-4">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    id="description"
                    rows={3}
                    value={formData.description}
                    onChange={handleInputChange}
                    className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    placeholder="Brief description of the material"
                  />
                </div>

                <div className="col-span-6 sm:col-span-3">
                  <label htmlFor="courseId" className="block text-sm font-medium text-gray-700">
                    Course <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="courseId"
                    name="courseId"
                    required
                    value={formData.courseId}
                    onChange={handleInputChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.name} ({course.code})
                      </option>
                    ))}
                    {courses.length === 0 && (
                      <option value="" disabled>No courses available</option>
                    )}
                  </select>
                </div>

                <div className="col-span-6 sm:col-span-3">
                  <label htmlFor="fileType" className="block text-sm font-medium text-gray-700">
                    Material Type
                  </label>
                  <select
                    id="fileType"
                    name="fileType"
                    value={formData.fileType}
                    onChange={handleInputChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    <option value="document">Document</option>
                    <option value="assignment">Assignment</option>
                    <option value="slides">Slides</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="col-span-6">
                  <label className="block text-sm font-medium text-gray-700">
                    File <span className="text-red-500">*</span>
                  </label>
                  {!selectedFile ? (
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                      <div className="space-y-1 text-center">
                        <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label
                            htmlFor="file-upload"
                            className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                          >
                            <span>Upload a file</span>
                            <input
                              id="file-upload"
                              name="file-upload"
                              type="file"
                              className="sr-only"
                              onChange={handleFileChange}
                            />
                          </label>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">
                          PDF, DOC, PPT, TXT up to 10MB
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-1 flex items-center justify-between px-4 py-3 bg-gray-50 rounded-md">
                      <div className="flex items-center">
                        <FiFile className="h-6 w-6 text-gray-400" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeFile}
                        className="text-gray-400 hover:text-gray-500"
                      >
                        <FiX className="h-5 w-5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="col-span-6">
                  <div className="flex items-start">
                    <div className="flex items-center h-5">
                      <input
                        id="isPublic"
                        name="isPublic"
                        type="checkbox"
                        checked={formData.isPublic}
                        onChange={handleInputChange}
                        className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <label htmlFor="isPublic" className="font-medium text-gray-700">
                        Make this material public
                      </label>
                      <p className="text-gray-500">
                        Public materials are visible to all students in the course.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {isUploading && uploadProgress > 0 && (
              <div className="px-4 pb-5 sm:px-6">
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-indigo-600 h-2.5 rounded-full"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="mt-2 text-sm text-gray-500 text-right">
                  Uploading... {uploadProgress}%
                </p>
              </div>
            )}

            <div className="px-4 py-3 bg-gray-50 text-right sm:px-6">
              <button
                type="submit"
                disabled={isUploading || !selectedFile}
                className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white ${
                  isUploading || !selectedFile
                    ? 'bg-indigo-300 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                }`}
              >
                {isUploading ? 'Uploading...' : 'Upload Material'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
