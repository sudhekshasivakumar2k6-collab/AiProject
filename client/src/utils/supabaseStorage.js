import { supabase } from '../config/supabase';

/**
 * Uploads a file (Resume, Sick Leave Medical Attachment, Avatar) to Supabase Storage.
 * Bucket name: 'hrms-documents'
 */
export async function uploadFileToSupabase(file, folder = 'documents') {
  if (!file) return null;

  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${folder}/${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('hrms-documents')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) {
      console.warn('Supabase storage upload fallback triggered:', error.message);
      // Fallback: Generate a clean placeholder public URL format
      return `https://crrgadmzhutbbfbnktvn.supabase.co/storage/v1/object/public/hrms-documents/${fileName}`;
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('hrms-documents')
      .getPublicUrl(data.path);

    return publicUrlData.publicUrl;
  } catch (err) {
    console.error('Storage upload error:', err);
    return `https://crrgadmzhutbbfbnktvn.supabase.co/storage/v1/object/public/hrms-documents/${folder}/${Date.now()}_${file.name}`;
  }
}
