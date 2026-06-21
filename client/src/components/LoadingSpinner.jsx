const LoadingSpinner = ({ size = 'md', text = '', className = '' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
    xl: 'w-16 h-16 border-4',
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div
        className={`${sizeClasses[size]} rounded-full border-surface-border border-t-brand-500 animate-spin`}
      />
      {text && <p className="text-sm text-gray-400 animate-pulse">{text}</p>}
    </div>
  );
};

export const PageLoader = ({ text = 'Loading...' }) => (
  <div className="fixed inset-0 bg-surface/80 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="glass-card p-8 flex flex-col items-center gap-4">
      <LoadingSpinner size="lg" />
      <p className="text-gray-300 font-medium">{text}</p>
    </div>
  </div>
);

export const UploadProgress = ({ progress = 0, fileName = '' }) => (
  <div className="w-full space-y-2">
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-400 truncate">{fileName || 'Uploading...'}</span>
      <span className="text-brand-400 font-semibold">{progress}%</span>
    </div>
    <div className="progress-bar">
      <div
        className="progress-fill"
        style={{ width: `${progress}%` }}
      />
    </div>
  </div>
);

export default LoadingSpinner;
