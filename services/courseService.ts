import { supabase } from '../lib/supabase';
import { Course, FileAttachment } from '../types';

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
  const { error } = await supabase
    .from('courses')
    .insert([course]);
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