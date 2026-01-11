import React, { useState, useEffect } from 'react';
import { supabase, formatError } from './lib/supabase';
import { Course, ViewMode } from './types';
import { fetchCourses, createCourse, updateCourse, uploadFileToBase64 } from './services/courseService';
import CourseCard from './components/CourseCard';
import CourseDetail from './components/CourseDetail';
import RLSModal from './components/RLSModal';
import { Lock, Unlock, Plus, Search, Loader2, X, Image as ImageIcon } from 'lucide-react';

function App() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRLSModal, setShowRLSModal] = useState(false);

  // View State
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  // Admin State
  const [isAdmin, setIsAdmin] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authCode, setAuthCode] = useState('');

  // CRUD Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  
  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImage, setFormImage] = useState<string>('');

  // Initial Fetch
  const loadCourses = async () => {
    setLoading(true);
    const { data, error } = await fetchCourses();
    setLoading(false);

    if (error) {
      const errMsg = formatError(error);
      setError(errMsg);
      if (error.code === '42501') {
        setShowRLSModal(true);
      }
    } else {
      setCourses(data || []);
      setError(null);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  // Handlers
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authCode === 'PV') {
      setIsAdmin(true);
      setAuthModalOpen(false);
      setAuthCode('');
    } else {
      alert('Invalid Access Code');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setViewMode('dashboard');
  };

  const openCreateModal = () => {
    setEditingCourse(null);
    setFormTitle('');
    setFormDescription('');
    setFormImage('');
    setCreateModalOpen(true);
  };

  const openEditModal = (e: React.MouseEvent, course: Course) => {
    e.stopPropagation();
    setEditingCourse(course);
    setFormTitle(course.title);
    setFormDescription(course.description || '');
    setFormImage(course.image_url);
    setCreateModalOpen(true);
  };

  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle) return;

    const imageUrl = formImage || `https://picsum.photos/seed/${Math.random()}/800/600`;

    if (editingCourse) {
      // Update
      const { error } = await updateCourse(editingCourse.id, {
        title: formTitle,
        description: formDescription,
        image_url: imageUrl
      });
      if (error) alert(formatError(error));
    } else {
      // Create
      const { error } = await createCourse({
        title: formTitle,
        description: formDescription || 'New course description...',
        image_url: imageUrl,
        tag: 'AIS+',
        progress: 0,
        files: []
      });
      if (error) alert(formatError(error));
    }

    setCreateModalOpen(false);
    loadCourses();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const base64 = await uploadFileToBase64(e.target.files[0]);
        setFormImage(base64);
      } catch (err) {
        console.error("Image upload failed", err);
      }
    }
  };

  // Rendering
  const activeCourse = courses.find(c => c.id === selectedCourseId);

  if (viewMode === 'detail' && activeCourse) {
    return (
      <CourseDetail 
        course={activeCourse} 
        isAdmin={isAdmin} 
        onBack={() => setViewMode('dashboard')}
        onUpdate={loadCourses}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <RLSModal isOpen={showRLSModal} onClose={() => setShowRLSModal(false)} />

      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold text-xs rounded-lg">
              AIS
            </div>
            <span className="font-semibold text-gray-900 tracking-tight hidden sm:block">AI Automation Society</span>
          </div>

          <nav className="flex items-center bg-gray-100 rounded-full px-1.5 py-1">
            <button className="px-4 py-1.5 bg-white shadow-sm rounded-full text-sm font-medium text-black">
              Classroom
            </button>
          </nav>

          <div className="flex items-center space-x-4">
            {isAdmin ? (
              <button onClick={handleLogout} className="p-2 text-gray-500 hover:text-black transition-colors" title="Logout">
                <Unlock className="w-5 h-5" />
              </button>
            ) : (
              <button onClick={() => setAuthModalOpen(true)} className="p-2 text-gray-500 hover:text-black transition-colors" title="Admin Login">
                <Lock className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Controls */}
        <div className="flex items-center justify-between mb-8">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search courses..." 
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 w-64"
            />
          </div>
          
          {isAdmin && (
            <button 
              onClick={openCreateModal}
              className="flex items-center px-4 py-2 bg-black text-white rounded-xl shadow-lg hover:bg-gray-800 transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Card
            </button>
          )}
        </div>

        {/* Loading / Error States */}
        {loading && (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        )}

        {error && !showRLSModal && (
           <div className="text-center py-20 text-red-500">
             <p>{error}</p>
             <button onClick={loadCourses} className="mt-4 underline">Retry</button>
           </div>
        )}

        {/* Course Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => (
              <CourseCard 
                key={course.id} 
                course={course} 
                isAdmin={isAdmin}
                onClick={() => {
                  setSelectedCourseId(course.id);
                  setViewMode('detail');
                }}
                onEdit={(e) => openEditModal(e, course)}
              />
            ))}
          </div>
        )}

        {!loading && !error && courses.length === 0 && (
          <div className="text-center py-24 text-gray-400">
            <p>No courses found. {isAdmin ? "Create one!" : "Check back later."}</p>
          </div>
        )}
      </main>

      {/* Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">Admin Access</h3>
              <button onClick={() => setAuthModalOpen(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleAuthSubmit}>
              <input 
                type="password" 
                value={authCode}
                onChange={(e) => setAuthCode(e.target.value)}
                placeholder="Enter Access Code"
                className="w-full p-3 border border-gray-200 rounded-xl mb-4 focus:ring-2 focus:ring-black focus:outline-none"
                autoFocus
              />
              <button type="submit" className="w-full bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800">
                Unlock Interface
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">{editingCourse ? 'Edit Course' : 'Create Course'}</h3>
              <button onClick={() => setCreateModalOpen(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleCourseSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Course Title</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:outline-none"
                    placeholder="e.g. Intro to Neural Networks"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:outline-none resize-none"
                    placeholder="Brief description of the course..."
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cover Image</label>
                  <div className="border border-gray-200 rounded-xl p-3 flex items-center space-x-3">
                    {formImage && (
                      <img src={formImage} alt="Preview" className="w-12 h-12 rounded-lg object-cover" />
                    )}
                    <label className="flex-1 cursor-pointer">
                      <span className="text-sm text-blue-600 hover:text-blue-700">Upload Image</span>
                      <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                    </label>
                    <span className="text-xs text-gray-400">or random</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="flex-1 py-3 text-gray-600 font-medium hover:bg-gray-50 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800"
                >
                  {editingCourse ? 'Save Changes' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;