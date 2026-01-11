import React, { useState, useCallback, useEffect } from 'react';
import { Course, FileAttachment } from '../types';
import { ArrowLeft, Save, File as FileIcon, Image as ImageIcon, Video, X, UploadCloud, Download } from 'lucide-react';
import { updateCourse, uploadFileToBase64 } from '../services/courseService';

interface CourseDetailProps {
  course: Course;
  isAdmin: boolean;
  onBack: () => void;
  onUpdate: () => void; // Trigger refresh
}

const CourseDetail: React.FC<CourseDetailProps> = ({ course, isAdmin, onBack, onUpdate }) => {
  const [description, setDescription] = useState(course.content_description || '');
  const [files, setFiles] = useState<FileAttachment[]>(course.files || []);
  const [isSaving, setIsSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    setDescription(course.content_description || '');
    setFiles(course.files || []);
  }, [course]);

  const handleSave = async () => {
    setIsSaving(true);
    await updateCourse(course.id, {
      content_description: description,
      files: files
    });
    setIsSaving(false);
    onUpdate();
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFiles = Array.from(e.dataTransfer.files) as File[];
      const newAttachments: FileAttachment[] = [];

      for (const file of droppedFiles) {
        try {
          const base64 = await uploadFileToBase64(file);
          newAttachments.push({
            name: file.name,
            type: file.type,
            data: base64,
            lastModified: file.lastModified
          });
        } catch (err) {
          console.error("Error reading file", err);
        }
      }
      setFiles(prev => [...prev, ...newAttachments]);
    }
  }, []);

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFiles = Array.from(e.target.files) as File[];
      const newAttachments: FileAttachment[] = [];
      for (const file of selectedFiles) {
        const base64 = await uploadFileToBase64(file);
        newAttachments.push({
          name: file.name,
          type: file.type,
          data: base64,
          lastModified: file.lastModified
        });
      }
      setFiles(prev => [...prev, ...newAttachments]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <ImageIcon className="w-5 h-5 text-blue-600" />;
    if (type.startsWith('video/')) return <Video className="w-5 h-5 text-red-600" />;
    return <FileIcon className="w-5 h-5 text-gray-600" />;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center text-gray-500 hover:text-black transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          <span className="font-medium">Back to Classroom</span>
        </button>
        
        <h1 className="text-lg font-bold text-gray-900 truncate max-w-md hidden md:block">
          {course.title}
        </h1>

        {isAdmin && (
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        )}
        {!isAdmin && <div className="w-24" />} 
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Description */}
          <div className="lg:col-span-2 space-y-6">
             <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">About this Course</h2>
                  <div className="h-1 w-10 bg-blue-600 rounded-full"></div>
                </div>
                {isAdmin ? (
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full h-96 p-4 rounded-xl border border-gray-200 focus:border-black focus:ring-0 text-gray-700 leading-relaxed resize-none"
                    placeholder="Enter course content description here..."
                  />
                ) : (
                  <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
                    {description || "No content details available yet."}
                  </div>
                )}
             </div>
          </div>

          {/* Right Column: Files & Metadata */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <span className="bg-gray-100 p-2 rounded-lg mr-3">
                  <FileIcon className="w-5 h-5 text-gray-700" />
                </span>
                Course Resources
              </h3>
              
              <div className="space-y-3">
                {files.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-xl">
                    No resources attached
                  </div>
                )}

                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg group hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3 overflow-hidden">
                      {getFileIcon(file.type)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                        <p className="text-xs text-gray-500 uppercase">{file.type.split('/')[1] || 'FILE'}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      {isAdmin ? (
                        <button onClick={() => removeFile(index)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-md">
                          <X className="w-4 h-4" />
                        </button>
                      ) : (
                        <a href={file.data} download={file.name} className="p-1.5 text-gray-400 hover:text-blue-600 rounded-md">
                          <Download className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {isAdmin && (
                <div 
                  className={`mt-6 border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-400'}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <UploadCloud className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm font-medium text-gray-900">Click to upload</p>
                  <p className="text-xs text-gray-500 mt-1">or drag and drop</p>
                  <input 
                    id="file-upload" 
                    type="file" 
                    className="hidden" 
                    multiple 
                    onChange={handleFileInput} 
                  />
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CourseDetail;