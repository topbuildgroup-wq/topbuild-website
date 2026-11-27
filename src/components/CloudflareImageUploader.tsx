import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, CheckCircle2, AlertCircle, RefreshCw, X, Link, Cloud, Sparkles, FolderOpen } from 'lucide-react';

export type ImageUploadType = 'hero' | 'thumbnail' | 'gallery' | 'service' | 'industry' | 'leader' | 'logo' | 'general';

interface CloudflareImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  recommendedSize?: string;
  imageType?: ImageUploadType;
  className?: string;
}

function formatBytes(bytes: number, decimals = 1): string {
  if (!bytes) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export const CloudflareImageUploader: React.FC<CloudflareImageUploaderProps> = ({
  value,
  onChange,
  label = 'Upload Photo',
  recommendedSize = '1920x1080 (16:9)',
  imageType = 'general',
  className = '',
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [optimizationStats, setOptimizationStats] = useState<{
    originalSize: number;
    optimizedSize: number;
    savedPercent: number;
    dimensions?: { width?: number; height?: number };
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [showR2Library, setShowR2Library] = useState(false);
  const [r2Files, setR2Files] = useState<Array<{ key: string; url: string; size: number; lastModified: string | null }>>([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadR2Library = async () => {
    const nextOpen = !showR2Library;
    setShowR2Library(nextOpen);
    if (!nextOpen) return;

    setIsLoadingLibrary(true);
    setLibraryError(null);
    try {
      const res = await fetch('/api/r2/list');
      const rawText = await res.text();
      let parsed: any = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : null;
      } catch {
        parsed = null;
      }
      if (!res.ok || !parsed?.success) {
        throw new Error(parsed?.error || 'R2 보관함 목록을 불러오지 못했습니다.');
      }
      setR2Files(Array.isArray(parsed.files) ? parsed.files : []);
    } catch (err: any) {
      setLibraryError(err?.message || 'R2 보관함을 불러오지 못했습니다.');
    } finally {
      setIsLoadingLibrary(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Support standard image types as well as SVGs and HEIC with lenient extension matching
    const isImageMime = file.type.startsWith('image/');
    const isImageExt = /\.(jpg|jpeg|png|gif|webp|svg|heic|avif|ico|bmp)$/i.test(file.name);
    
    if (!isImageMime && !isImageExt) {
      setUploadError('Please select a valid image file (PNG, JPG, SVG, WebP, AVIF).');
      return;
    }

    if (file.size > 30 * 1024 * 1024) {
      setUploadError('File size exceeds 30MB limit.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);
    setOptimizationStats(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('imageType', imageType);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const rawText = await response.text();
      let parsed: any = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : null;
      } catch {
        parsed = null;
      }

      if (!response.ok) {
        throw new Error(parsed?.details || parsed?.error || `Upload failed with HTTP ${response.status}`);
      }

      const result = parsed || {};
      if (result.url) {
        onChange(result.url);
        
        if (result.savedPercent !== undefined && result.originalSize && result.optimizedSize) {
          setOptimizationStats({
            originalSize: result.originalSize,
            optimizedSize: result.optimizedSize,
            savedPercent: result.savedPercent,
            dimensions: result.dimensions,
          });
        }

        if (result.storage === 'cloudflare_r2') {
          setUploadSuccess(`Cloudflare R2 CDN에 최적화 업로드 완료`);
        } else {
          setUploadSuccess('이미지 업로드 및 최적화 완료');
        }
        setTimeout(() => setUploadSuccess(null), 6000);
      } else {
        throw new Error('No image URL returned from server');
      }
    } catch (err: any) {
      console.error('Upload error:', err);
      setUploadError(err.message || 'Failed to upload photo. Please check server connection.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-semibold uppercase text-neutral-500 flex items-center gap-1.5">
          <Cloud className="w-3.5 h-3.5 text-[#F26B21]" />
          <span>{label}</span>
        </label>
        <div className="flex items-center gap-2">
          {recommendedSize && (
            <span className="text-[11px] text-neutral-300 bg-neutral-900 border border-neutral-800 px-1.5 py-0.5 rounded-xs">
              {recommendedSize}
            </span>
          )}
          <button
            type="button"
            onClick={loadR2Library}
            className="text-[11px] font-bold bg-[#F26B21] hover:bg-[#d95915] text-white px-2.5 py-1 rounded-sm flex items-center gap-1 cursor-pointer shadow-xs"
          >
            <FolderOpen className="w-3 h-3" />
            <span>{showR2Library ? 'R2 목록 닫기' : 'R2 기존 사진 불러오기'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="text-[11px] font-medium text-neutral-500 hover:text-[#F26B21] flex items-center gap-1 underline underline-offset-2 cursor-pointer"
          >
            <Link className="w-3 h-3" />
            <span>{showUrlInput ? 'Hide URL' : 'Direct URL'}</span>
          </button>
        </div>
      </div>

      {/* Existing Cloudflare R2 Library Picker */}
      {showR2Library && (
        <div className="bg-neutral-950 border border-neutral-800 rounded-sm p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-neutral-300">
            <span className="font-bold flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 text-[#F26B21]" />
              <span>Cloudflare R2 버킷에 이미 업로드된 사진 ({r2Files.length}개)</span>
            </span>
            <button
              type="button"
              onClick={() => setShowR2Library(false)}
              className="text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {isLoadingLibrary ? (
            <div className="py-4 text-center text-xs text-neutral-400 flex items-center justify-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#F26B21]" />
              <span>R2 버킷 목록 불러오는 중...</span>
            </div>
          ) : libraryError ? (
            <p className="text-xs text-red-400">{libraryError}</p>
          ) : r2Files.length === 0 ? (
            <p className="text-xs text-neutral-400">저장된 이미지가 없습니다.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-56 overflow-y-auto pr-1">
              {r2Files.map((file) => (
                <button
                  key={file.key}
                  type="button"
                  onClick={() => {
                    onChange(file.url);
                    setShowR2Library(false);
                    setUploadSuccess('R2 버킷에서 기존 이미지를 불러왔습니다.');
                    setTimeout(() => setUploadSuccess(null), 4000);
                  }}
                  className="group relative aspect-square bg-neutral-900 border border-neutral-800 hover:border-[#F26B21] rounded-xs overflow-hidden text-left cursor-pointer"
                  title={file.key}
                >
                  <img
                    src={file.url}
                    alt={file.key}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-black/75 px-1 py-0.5 text-[9px] text-neutral-200 truncate">
                    {file.key.replace(/^projects\//, '')}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml,image/heic"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFileUpload(e.target.files[0]);
          }
        }}
      />

      {/* Direct URL input fallback */}
      {showUrlInput && (
        <div className="flex items-center gap-2">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://cdn.topbuildgroup.ca/projects/..."
            className="flex-1 bg-neutral-950 border border-neutral-700 rounded-sm px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F26B21]"
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOptimizationStats(null);
              }}
              className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded-sm text-xs"
              title="Clear"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Upload Zone / Preview Card */}
      {value ? (
        <div className="relative group bg-neutral-950 border border-neutral-800 rounded-sm overflow-hidden p-2.5 flex items-center gap-3">
          <div className="w-20 h-16 rounded-xs bg-neutral-900 overflow-hidden shrink-0 border border-neutral-800 relative">
            <img
              src={value || undefined}
              alt="Preview"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80';
              }}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-neutral-300 font-mono truncate">
              <span className="truncate">{value}</span>
            </div>
            
            <div className="flex items-center gap-2 mt-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="text-[11px] font-semibold bg-neutral-800 hover:bg-neutral-700 text-white px-2.5 py-1 rounded-sm flex items-center gap-1 transition-colors cursor-pointer"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin text-[#F26B21]" />
                    <span>최적화 업로드 중...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3 h-3 text-[#F26B21]" />
                    <span>Change Photo</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOptimizationStats(null);
                }}
                className="text-[11px] text-neutral-400 hover:text-red-400 px-2 py-1 transition-colors cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-sm p-4 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-[#F26B21] bg-[#F26B21]/10'
              : 'border-neutral-700 hover:border-neutral-500 bg-neutral-950/60 hover:bg-neutral-900/40'
          }`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center justify-center py-2 space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin text-[#F26B21]" />
              <p className="text-xs text-white font-medium">
                해상도 자동 맞춤 및 WebP 고효율 압축 중...
              </p>
              <p className="text-[11px] text-neutral-400">
                Cloudflare R2 스토리지로 초고속 전송
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-1 space-y-1.5">
              <div className="w-8 h-8 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-[#F26B21]">
                <Upload className="w-4 h-4" />
              </div>
              <div className="text-xs text-neutral-300">
                <span className="font-semibold text-white">Click to upload</span> or drag and drop photo
              </div>
              <p className="text-[10px] text-neutral-400">
                대용량 원본(최대 25MB)도 <strong>자동 해상도 조절 + WebP 경량화</strong>되어 용량 낭비 없이 저장됩니다.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Optimization Statistics Badge */}
      {optimizationStats && (
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-950/80 border border-emerald-800/80 px-2.5 py-1.5 rounded-sm">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            자동 최적화 완료: <strong>{formatBytes(optimizationStats.originalSize)}</strong> → <strong>{formatBytes(optimizationStats.optimizedSize)}</strong> ({optimizationStats.savedPercent}% 절감)
            {optimizationStats.dimensions?.width && ` • ${optimizationStats.dimensions.width}×${optimizationStats.dimensions.height}px WebP`}
          </span>
        </div>
      )}

      {/* Notifications */}
      {uploadSuccess && !optimizationStats && (
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      {uploadError && (
        <div className="flex items-center gap-1.5 text-[11px] text-red-400">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
};
