/**
 * Image utility functions for the face registration system
 */

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

/**
 * Validate a single image file
 */
export const validateImageFile = (file) => {
  const errors = [];

  if (!ALLOWED_TYPES.includes(file.type)) {
    errors.push(`"${file.name}" is not a valid image format. Use JPG or PNG.`);
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    errors.push(`"${file.name}" (${sizeMB}MB) exceeds the 5MB limit.`);
  }

  return errors;
};

/**
 * Validate an array of image files
 */
export const validateImageFiles = (files, min = 5, max = 10) => {
  const allErrors = [];

  if (files.length < min) {
    allErrors.push(`Please select at least ${min} images (you selected ${files.length}).`);
    return { valid: false, errors: allErrors };
  }

  if (files.length > max) {
    allErrors.push(`Maximum ${max} images allowed (you selected ${files.length}).`);
    return { valid: false, errors: allErrors };
  }

  files.forEach((file) => {
    const fileErrors = validateImageFile(file);
    allErrors.push(...fileErrors);
  });

  return {
    valid: allErrors.length === 0,
    errors: allErrors,
  };
};

/**
 * Create an object URL for preview (memory-efficient)
 */
export const createPreviewUrl = (file) => {
  return URL.createObjectURL(file);
};

/**
 * Revoke object URLs to free memory
 */
export const revokePreviewUrls = (urls) => {
  urls.forEach((url) => {
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  });
};

/**
 * Convert base64 data URL to a Blob/File object
 */
export const dataUrlToFile = (dataUrl, filename = `capture_${Date.now()}.jpg`) => {
  try {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  } catch {
    return null;
  }
};

/**
 * Compress/resize an image using canvas
 */
export const compressImage = (file, maxWidth = 800, quality = 0.85) => {
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      let { width, height } = img;

      // Resize if larger than maxWidth
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(objectUrl);
          const compressedFile = new File([blob], file.name, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          resolve(compressedFile);
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file); // Return original on error
    };

    img.src = objectUrl;
  });
};

/**
 * Format bytes to human-readable string
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};
