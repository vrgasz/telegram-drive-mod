// Pengelompokan kategori file untuk daftar file mobile.
// Kategori hanya menyaring tampilan daftar yang sudah dimuat; file tidak
// dipindah atau digandakan. File di Pesan Tersimpan tampil di tab
// kategorinya (mis. foto di tab Foto, video di tab Video).
import type { TelegramFile } from '../types';

export type FileCategory = 'all' | 'photo' | 'video' | 'audio' | 'document' | 'apk' | 'other';

export const FILE_CATEGORIES: Array<{ id: FileCategory; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'photo', label: 'Foto' },
  { id: 'video', label: 'Video' },
  { id: 'audio', label: 'Audio' },
  { id: 'document', label: 'Dokumen' },
  { id: 'apk', label: 'APK' },
  { id: 'other', label: 'Lainnya' },
];

const PHOTO_EXT = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'heic', 'heif', 'avif', 'svg', 'tif', 'tiff']);
const VIDEO_EXT = new Set(['mp4', 'mkv', 'mov', 'avi', 'webm', 'm4v', '3gp', 'ts', 'flv', 'wmv', 'mpg', 'mpeg']);
const AUDIO_EXT = new Set(['mp3', 'wav', 'ogg', 'oga', 'm4a', 'aac', 'flac', 'opus', 'wma', 'amr', 'mid', 'midi']);
const DOCUMENT_EXT = new Set([
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'md', 'rtf', 'odt', 'ods', 'odp',
  'csv', 'epub', 'mobi', 'azw', 'azw3', 'djvu', 'tex', 'log', 'json', 'xml',
]);

function extensionOf(file: TelegramFile): string {
  const fromField = (file.file_ext || '').replace(/^\./, '').toLowerCase();
  if (fromField) return fromField;
  const name = (file.name || '').toLowerCase();
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1) : '';
}

export function categorizeFile(file: TelegramFile): Exclude<FileCategory, 'all'> {
  const mime = (file.mime_type || '').toLowerCase();
  const ext = extensionOf(file);

  if (ext === 'apk' || mime === 'application/vnd.android.package-archive') return 'apk';
  if (mime.startsWith('image/') || PHOTO_EXT.has(ext)) return 'photo';
  if (mime.startsWith('video/') || VIDEO_EXT.has(ext)) return 'video';
  if (mime.startsWith('audio/') || AUDIO_EXT.has(ext)) return 'audio';
  if (
    mime.startsWith('text/')
    || mime === 'application/pdf'
    || mime.includes('msword')
    || mime.includes('officedocument')
    || mime.includes('opendocument')
    || mime === 'application/epub+zip'
    || DOCUMENT_EXT.has(ext)
  ) return 'document';
  return 'other';
}

export function countByCategory(files: TelegramFile[]): Record<FileCategory, number> {
  const counts: Record<FileCategory, number> = {
    all: files.length, photo: 0, video: 0, audio: 0, document: 0, apk: 0, other: 0,
  };
  for (const file of files) counts[categorizeFile(file)] += 1;
  return counts;
}

export function filterByCategory(files: TelegramFile[], category: FileCategory): TelegramFile[] {
  if (category === 'all') return files;
  return files.filter(file => categorizeFile(file) === category);
}
