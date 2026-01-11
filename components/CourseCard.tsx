import React, { useState } from 'react';
import { Course } from '../types';
import { Play, Pencil, MoreHorizontal } from 'lucide-react';

interface CourseCardProps {
  course: Course;
  onClick: () => void;
  isAdmin: boolean;
  onEdit: (e: React.MouseEvent) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onClick, isAdmin, onEdit }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="group relative bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden flex flex-col h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {/* Image Container */}
      <div className="relative aspect-video overflow-hidden bg-gray-100">
        <img 
          src={course.image_url || `https://picsum.photos/seed/${course.id}/800/600`} 
          alt={course.title}
          className={`w-full h-full object-cover transition-transform duration-700 ${isHovered ? 'scale-105' : 'scale-100'}`}
        />
        
        {/* Overlay */}
        <div className={`absolute inset-0 bg-black/20 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />

        {/* Play Icon */}
        <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
          <div className="bg-white/90 backdrop-blur-sm p-4 rounded-full shadow-lg">
            <Play className="w-6 h-6 text-black fill-black ml-1" />
          </div>
        </div>

        {/* Admin Edit Button */}
        {isAdmin && (
          <button 
            onClick={onEdit}
            className="absolute top-2 right-2 p-2 bg-white text-black rounded-lg shadow-sm hover:bg-gray-50 z-10"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}

        {/* Tag */}
        <div className="absolute top-2 left-2">
          <span className="px-2 py-1 bg-black/80 backdrop-blur-md text-white text-[10px] font-bold tracking-wider uppercase rounded-md">
            {course.tag || 'AIS+'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900 leading-tight line-clamp-2">
            {course.title}
          </h3>
        </div>
        <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-grow">
          {course.description || "No description provided."}
        </p>
        
        {/* Progress Bar */}
        <div className="mt-auto">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs font-medium text-gray-400">Progress</span>
            <span className="text-xs font-medium text-gray-900">{course.progress}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-black h-1.5 rounded-full" 
              style={{ width: `${course.progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;