import { useCallback, useState, useRef } from 'react';
import { Upload, X, ImagePlus, Check, AlertCircle, Image } from 'lucide-react';
import { validateImageFiles, createPreviewUrl, revokePreviewUrls, formatFileSize } from '../utils/imageUtils';

const MIN_IMAGES = 5;
const MAX_IMAGES = 10;

const ImageUpload = ({ onFilesChange }) => {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [errors, setErrors] = useState([]);
  const fileInputRef = useRef(null);

  const handleFiles = useCallback((newFiles) => {
    const fileArray = Array.from(newFiles);
    const combined = [...files, ...fileArray].slice(0, MAX_IMAGES);

    // Validate
    const validation = validateImageFiles(combined, 1, MAX_IMAGES);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors([]);

    // Create previews for new files only
    const newPreviews = fileArray.slice(0, MAX_IMAGES - files.length).map(createPreviewUrl);
    const allPreviews = [...previews, ...newPreviews];

    setFiles(combined);
    setPreviews(allPreviews);
    onFilesChange?.(combined);
  }, [files, previews, onFilesChange]);

  const removeFile = useCallback((index) => {
    const newFiles = files.filter((_, i) => i !== index);
    const removedUrl = previews[index];
    if (removedUrl) revokePreviewUrls([removedUrl]);
    const newPreviews = previews.filter((_, i) => i !== index);

    setFiles(newFiles);
    setPreviews(newPreviews);
    setErrors([]);
    onFilesChange?.(newFiles);
  }, [files, previews, onFilesChange]);

  const clearAll = () => {
    revokePreviewUrls(previews);
    setFiles([]);
    setPreviews([]);
    setErrors([]);
    onFilesChange?.([]);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const onDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const onDragLeave = () => setDragOver(false);

  const hasMinImages = files.length >= MIN_IMAGES;
  const isAtMax = files.length >= MAX_IMAGES;

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      {!isAtMax && (
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-10 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-300 ${
            dragOver
              ? 'border-brand-500 bg-brand-500/10 scale-[1.01]'
              : 'border-surface-border hover:border-brand-500/60 hover:bg-surface-elevated/50'
          }`}
        >
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${
            dragOver ? 'bg-brand-500/30 scale-110' : 'bg-surface-elevated'
          }`}>
            {dragOver ? (
              <ImagePlus size={28} className="text-brand-400 animate-bounce" />
            ) : (
              <Upload size={28} className="text-gray-400" />
            )}
          </div>

          <div className="text-center">
            <p className="font-semibold text-white">
              {dragOver ? 'Drop your photos here' : 'Upload Face Photos'}
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Drag & drop or <span className="text-brand-400 font-medium">browse files</span>
            </p>
            <p className="text-xs text-gray-500 mt-2">
              JPG, PNG • Max 5MB each • {MIN_IMAGES}–{MAX_IMAGES} photos required
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
            id="image-upload-input"
          />
        </div>
      )}

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">
            Selected: <span className={`font-bold ${hasMinImages ? 'text-green-400' : 'text-brand-400'}`}>
              {files.length}
            </span> / {MAX_IMAGES} photos
          </span>
          {files.length > 0 && (
            <button onClick={clearAll} className="text-xs text-red-400 hover:text-red-300 transition-colors">
              Clear all
            </button>
          )}
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill transition-all duration-700"
            style={{
              width: `${Math.min(100, (files.length / MIN_IMAGES) * 100)}%`,
              background: hasMinImages
                ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
            }}
          />
        </div>
        {hasMinImages && (
          <p className="text-xs text-green-400 flex items-center gap-1">
            <Check size={12} /> Great! You can add up to {MAX_IMAGES - files.length} more for better accuracy.
          </p>
        )}
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 space-y-1">
          {errors.map((err, i) => (
            <p key={i} className="text-xs text-red-400 flex items-start gap-1.5">
              <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
              {err}
            </p>
          ))}
        </div>
      )}

      {/* Image Grid */}
      {files.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-300 mb-3">Selected Photos</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {previews.map((url, i) => (
              <div key={i} className="image-thumb group aspect-square">
                <img
                  src={url}
                  alt={`Photo ${i + 1}`}
                  className="w-full h-full object-cover rounded-xl"
                />
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex flex-col items-center justify-center gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                    className="p-1.5 bg-red-500/80 rounded-lg hover:bg-red-500 transition-colors"
                  >
                    <X size={14} className="text-white" />
                  </button>
                </div>

                {/* File info */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent rounded-b-xl p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs text-gray-300 truncate">{formatFileSize(files[i]?.size || 0)}</p>
                </div>

                {/* Number badge */}
                <div className="absolute top-1 left-1 bg-black/60 rounded px-1.5 py-0.5 text-xs text-white leading-none">
                  {i + 1}
                </div>
              </div>
            ))}

            {/* Add more button if under max */}
            {!isAtMax && files.length >= MIN_IMAGES && (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-xl border-2 border-dashed border-surface-border hover:border-brand-500/60 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all hover:bg-surface-elevated/50"
              >
                <ImagePlus size={20} className="text-gray-500" />
                <span className="text-xs text-gray-500">Add more</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="rounded-xl bg-surface-elevated/50 border border-surface-border p-4 space-y-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">📸 Photo Tips</p>
        <ul className="space-y-1">
          {[
            'Use good lighting — face should be clearly visible',
            'Take photos from different angles (front, left, right, up, down)',
            'Remove glasses or hat for best results',
            'Plain background works best',
          ].map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-gray-500">
              <span className="text-brand-500 mt-0.5">•</span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ImageUpload;
