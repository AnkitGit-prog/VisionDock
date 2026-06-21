import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Custom hook for managing webcam access and capturing
 */
const useCamera = () => {
  const [isActive, setIsActive] = useState(false);
  const [hasPermission, setHasPermission] = useState(null); // null = unknown, true/false
  const [error, setError] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const webcamRef = useRef(null);

  // Get available video devices
  const getDevices = useCallback(async () => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = allDevices.filter((d) => d.kind === 'videoinput');
      setDevices(videoDevices);
      if (videoDevices.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(videoDevices[0].deviceId);
      }
    } catch (err) {
      console.error('Failed to enumerate devices:', err);
    }
  }, [selectedDeviceId]);

  // Request camera permission and start stream
  const startCamera = useCallback(async () => {
    setError(null);
    try {
      // Check if browser supports getUserMedia
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Your browser does not support camera access');
      }

      // Request permission
      await navigator.mediaDevices.getUserMedia({ video: true });
      setHasPermission(true);
      setIsActive(true);
      await getDevices();
    } catch (err) {
      setHasPermission(false);
      setIsActive(false);

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Camera permission denied. Please allow camera access and try again.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No camera found on this device. Please use image upload instead.');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setError('Camera is already in use by another application.');
      } else if (err.name === 'OverconstrainedError') {
        setError('Camera constraints could not be satisfied.');
      } else {
        setError(err.message || 'Failed to access camera.');
      }
    }
  }, [getDevices]);

  // Stop camera stream
  const stopCamera = useCallback(() => {
    setIsActive(false);
    setError(null);
  }, []);

  // Capture screenshot from webcam
  const capturePhoto = useCallback(() => {
    if (!webcamRef.current) return null;
    try {
      const imageSrc = webcamRef.current.getScreenshot({
        width: 720,
        height: 720,
      });
      return imageSrc; // Returns base64 data URL
    } catch (err) {
      console.error('Capture error:', err);
      return null;
    }
  }, []);

  // Convert base64 to File object
  const base64ToFile = useCallback((base64String, filename = 'capture.jpg') => {
    try {
      const arr = base64String.split(',');
      const mime = arr[0].match(/:(.*?);/)[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new File([u8arr], filename, { type: mime });
    } catch (err) {
      console.error('base64ToFile error:', err);
      return null;
    }
  }, []);

  // Check if camera is supported
  const isCameraSupported =
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices &&
    !!navigator.mediaDevices.getUserMedia;

  return {
    webcamRef,
    isActive,
    hasPermission,
    error,
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    startCamera,
    stopCamera,
    capturePhoto,
    base64ToFile,
    isCameraSupported,
  };
};

export default useCamera;
