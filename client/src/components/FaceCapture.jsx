import { useRef, useState, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw, Trash2, Check, AlertCircle, CameraOff, Loader } from 'lucide-react';
import useCamera from '../hooks/useCamera';
import { dataUrlToFile } from '../utils/imageUtils';

const MIN_PHOTOS = 5;
const MAX_PHOTOS = 10;

const FaceCapture = ({ onPhotosChange, existingCount = 0 }) => {
  const {
    webcamRef,
    isActive,
    hasPermission,
    error: cameraError,
    startCamera,
    stopCamera,
    isCameraSupported,
  } = useCamera();

  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [flashEffect, setFlashEffect] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const countdownRef = useRef(null);

  const totalCount = existingCount + capturedPhotos.length;
  const canCapture = isActive && totalCount < MAX_PHOTOS;
  const hasMinPhotos = totalCount >= MIN_PHOTOS;

  // Notify parent of changes
  useEffect(() => {
    const files = capturedPhotos.map((photo, i) =>
      dataUrlToFile(photo.dataUrl, `face_capture_${i + 1}.jpg`)
    ).filter(Boolean);
    onPhotosChange?.(files);
  }, [capturedPhotos, onPhotosChange]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      stopCamera();
    };
  }, [stopCamera]);

  const handleStartCamera = async () => {
    await startCamera();
  };

  const triggerFlash = () => {
    setFlashEffect(true);
    setTimeout(() => setFlashEffect(false), 200);
  };

  const capturePhoto = useCallback(() => {
    if (!webcamRef.current || !isActive) return;
    setIsCapturing(true);
    triggerFlash();

    const screenshot = webcamRef.current.getScreenshot({ width: 400, height: 400 });
    if (screenshot) {
      setCapturedPhotos((prev) => [
        ...prev,
        { dataUrl: screenshot, id: Date.now() },
      ]);
    }

    setTimeout(() => setIsCapturing(false), 500);
  }, [webcamRef, isActive]);

  const startCountdown = useCallback(() => {
    let count = 3;
    setCountdown(count);
    countdownRef.current = setInterval(() => {
      count--;
      if (count === 0) {
        clearInterval(countdownRef.current);
        setCountdown(null);
        capturePhoto();
      } else {
        setCountdown(count);
      }
    }, 1000);
  }, [capturePhoto]);

  const removePhoto = useCallback((id) => {
    setCapturedPhotos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearAll = () => {
    setCapturedPhotos([]);
  };

  return (
    <div className="space-y-4">
      {/* Camera View */}
      <div className="relative rounded-2xl overflow-hidden bg-surface-elevated border border-surface-border"
           style={{ aspectRatio: '1/1', maxHeight: '360px' }}>
        {/* Camera Stream */}
        {isActive && (
          <>
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              videoConstraints={{ facingMode: 'user', width: 720, height: 720 }}
              className="w-full h-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />

            {/* Face guide overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="face-guide w-40 h-52 sm:w-48 sm:h-60" />
            </div>

            {/* Corner brackets */}
            {['top-4 left-4', 'top-4 right-4', 'bottom-4 left-4', 'bottom-4 right-4'].map((pos, i) => (
              <div key={i} className={`absolute ${pos} w-6 h-6 pointer-events-none`}>
                <div className={`absolute w-full h-full border-brand-400 border-2
                  ${i === 0 ? 'border-b-0 border-r-0 rounded-tl-lg' :
                    i === 1 ? 'border-b-0 border-l-0 rounded-tr-lg' :
                    i === 2 ? 'border-t-0 border-r-0 rounded-bl-lg' :
                    'border-t-0 border-l-0 rounded-br-lg'}`} />
              </div>
            ))}

            {/* Flash effect */}
            {flashEffect && (
              <div className="absolute inset-0 bg-white animate-ping opacity-50" />
            )}

            {/* Countdown */}
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                <span className="text-8xl font-display font-black text-white animate-bounce-subtle">
                  {countdown}
                </span>
              </div>
            )}

            {/* Photo counter */}
            <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1 text-xs text-white font-semibold border border-white/20">
              {totalCount}/{MAX_PHOTOS}
            </div>
          </>
        )}

        {/* Inactive / Error state */}
        {!isActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6">
            {cameraError ? (
              <>
                <div className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center">
                  <CameraOff size={28} className="text-red-400" />
                </div>
                <p className="text-sm text-red-400 text-center max-w-xs">{cameraError}</p>
              </>
            ) : !isCameraSupported ? (
              <>
                <div className="w-16 h-16 rounded-full bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center">
                  <AlertCircle size={28} className="text-yellow-400" />
                </div>
                <p className="text-sm text-yellow-400 text-center">
                  Camera not supported in this browser. Please use image upload instead.
                </p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
                  <Camera size={32} className="text-brand-400" />
                </div>
                <p className="text-sm text-gray-400 text-center">
                  Allow camera access to capture your photos
                </p>
                <button onClick={handleStartCamera} className="btn-primary text-sm px-6 py-2.5">
                  <Camera size={16} />
                  Enable Camera
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Camera Controls */}
      {isActive && (
        <div className="flex gap-3">
          <button
            onClick={capturePhoto}
            disabled={!canCapture || isCapturing || countdown !== null}
            className="btn-primary flex-1 py-3"
          >
            {isCapturing ? (
              <Loader size={18} className="animate-spin" />
            ) : (
              <Camera size={18} />
            )}
            {isCapturing ? 'Capturing...' : 'Take Photo'}
          </button>

          <button
            onClick={startCountdown}
            disabled={!canCapture || isCapturing || countdown !== null}
            className="btn-secondary px-4"
            title="3-second timer"
          >
            <span className="text-sm font-bold">3s</span>
          </button>

          <button
            onClick={stopCamera}
            className="px-4 py-2 rounded-xl border border-surface-border text-gray-400 hover:text-white hover:border-gray-500 transition-all"
            title="Stop camera"
          >
            <CameraOff size={18} />
          </button>
        </div>
      )}

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">
            Photos captured: <span className={`font-bold ${hasMinPhotos ? 'text-green-400' : 'text-brand-400'}`}>
              {capturedPhotos.length}
            </span>
            {existingCount > 0 && (
              <span className="text-gray-500"> (+{existingCount} uploaded)</span>
            )}
          </span>
          <span className="text-gray-500">{MIN_PHOTOS} required</span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(100, (totalCount / MIN_PHOTOS) * 100)}%`,
              background: hasMinPhotos
                ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
            }}
          />
        </div>
        {hasMinPhotos && (
          <p className="text-xs text-green-400 flex items-center gap-1">
            <Check size={12} /> Minimum photos reached! You can capture more for better accuracy.
          </p>
        )}
      </div>

      {/* Captured Photos Grid */}
      {capturedPhotos.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-300">Captured Photos</p>
            <button
              onClick={clearAll}
              className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
            >
              <Trash2 size={12} /> Clear all
            </button>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
            {capturedPhotos.map((photo, idx) => (
              <div key={photo.id} className="image-thumb group aspect-square">
                <img
                  src={photo.dataUrl}
                  alt={`Capture ${idx + 1}`}
                  className="w-full h-full object-cover rounded-xl"
                  style={{ transform: 'scaleX(-1)' }}
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                  <button
                    onClick={() => removePhoto(photo.id)}
                    className="p-1.5 bg-red-500/80 rounded-lg hover:bg-red-500 transition-colors"
                  >
                    <Trash2 size={14} className="text-white" />
                  </button>
                </div>
                <div className="absolute bottom-1 left-1 bg-black/60 rounded px-1.5 py-0.5 text-xs text-white">
                  {idx + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FaceCapture;
