import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

const TOAST_ICONS = {
  success: { icon: CheckCircle, color: 'text-green-400', bg: 'border-green-500/30 bg-green-500/10' },
  error: { icon: XCircle, color: 'text-red-400', bg: 'border-red-500/30 bg-red-500/10' },
  warning: { icon: AlertCircle, color: 'text-yellow-400', bg: 'border-yellow-500/30 bg-yellow-500/10' },
  info: { icon: Info, color: 'text-blue-400', bg: 'border-blue-500/30 bg-blue-500/10' },
};

export const Toast = ({ message, type = 'info', duration = 5000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isLeaving, setIsLeaving] = useState(false);
  const { icon: Icon, color, bg } = TOAST_ICONS[type] || TOAST_ICONS.info;

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration]);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-sm shadow-lg max-w-sm w-full transition-all duration-300 ${bg} ${
        isLeaving ? 'opacity-0 translate-x-full' : 'opacity-100 translate-x-0'
      }`}
    >
      <Icon size={18} className={`${color} flex-shrink-0 mt-0.5`} />
      <p className="text-sm text-gray-200 flex-1 leading-relaxed">{message}</p>
      <button
        onClick={handleClose}
        className="text-gray-500 hover:text-gray-300 transition-colors flex-shrink-0"
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  );
};

// Toast container for managing multiple toasts
let toastQueue = [];
let listeners = [];

const notify = (message, type = 'info', duration = 5000) => {
  const id = Date.now() + Math.random();
  toastQueue = [...toastQueue, { id, message, type, duration }];
  listeners.forEach((listener) => listener(toastQueue));
  return id;
};

export const toast = {
  success: (msg, duration) => notify(msg, 'success', duration),
  error: (msg, duration) => notify(msg, 'error', duration),
  warning: (msg, duration) => notify(msg, 'warning', duration),
  info: (msg, duration) => notify(msg, 'info', duration),
};

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const listener = (queue) => setToasts([...queue]);
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  const removeToast = (id) => {
    toastQueue = toastQueue.filter((t) => t.id !== id);
    listeners.forEach((l) => l(toastQueue));
  };

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
      {toasts.map((t) => (
        <Toast
          key={t.id}
          message={t.message}
          type={t.type}
          duration={t.duration}
          onClose={() => removeToast(t.id)}
        />
      ))}
    </div>
  );
};

export default Toast;
