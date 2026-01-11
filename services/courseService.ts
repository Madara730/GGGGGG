import { supabase } from '../lib/supabase';
import { Course, FileAttachment } from '../types';

// Generate a unique ID for new courses
const generateCourseId = (): string => {
  return `course_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

export const fetchCourses = async (): Promise<{ data: Course[] | null; error: any }> => {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('id', { ascending: true });

  return { data: data as Course[], error };
};

export const fetchCourseById = async (id: string): Promise<{ data: Course | null; error: any }> => {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', id)
    .single();

  return { data: data as Course, error };
};

export const createCourse = async (course: Partial<Course>): Promise<{ error: any }> => {
  const newCourse = {
    ...course,
    id: course.id || generateCourseId(),
    content_description: course.content_description || '',
    files: course.files || [],
    progress: course.progress ?? 0,
    tag: course.tag || 'AIS+'
  };

  const { error } = await supabase
    .from('courses')
    .insert([newCourse]);
  return { error };
};

export const updateCourse = async (id: string, updates: Partial<Course>): Promise<{ error: any }> => {
  const { error } = await supabase
    .from('courses')
    .update(updates)
    .eq('id', id);
  return { error };
};

export const uploadFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};