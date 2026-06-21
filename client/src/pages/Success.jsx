import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, User, Hash, GitBranch, BookOpen, Mail, Image, Calendar, ArrowRight, Share2, Home } from 'lucide-react';
import { useEffect } from 'react';

const Success = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const student = location.state?.student;

  // Redirect if no student data (direct URL access)
  useEffect(() => {
    if (!student) {
      navigate('/', { replace: true });
    }
  }, [student, navigate]);

  if (!student) return null;

  const infoItems = [
    { icon: User, label: 'Name', value: student.name },
    { icon: Hash, label: 'Roll Number', value: student.rollNumber },
    { icon: GitBranch, label: 'Branch', value: student.branch },
    { icon: BookOpen, label: 'Semester', value: `Semester ${student.semester}` },
    { icon: Mail, label: 'Email', value: student.email },
    { icon: Image, label: 'Photos Submitted', value: `${student.imageCount} photos` },
    {
      icon: Calendar,
      label: 'Registered On',
      value: new Date(student.registrationDate).toLocaleDateString('en-IN', {
        year: 'numeric', month: 'long', day: 'numeric',
      }),
    },
  ];

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Smart Attendance Registration',
          text: `${student.name} has successfully registered for Smart Attendance!`,
        });
      } catch {}
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 flex items-center justify-center"
         style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0f1a0f 100%)' }}>
      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
             style={{ background: 'radial-gradient(circle, #22c55e, transparent)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-10 blur-3xl"
             style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
      </div>

      <div className="relative max-w-lg w-full animate-slide-up">
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center">
              <CheckCircle size={48} className="text-green-400" />
            </div>
            {/* Ripple effect */}
            <div className="absolute inset-0 rounded-full border-2 border-green-500/20 animate-ping" />
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-display font-black text-white mb-2">
            🎉 Registration
            <span className="block text-gradient" style={{
              backgroundImage: 'linear-gradient(135deg, #4ade80, #22c55e)'
            }}>
              Successful!
            </span>
          </h1>
          <p className="text-gray-400 text-sm sm:text-base max-w-sm mx-auto">
            Your face data has been submitted. The admin will review and activate your profile.
          </p>
        </div>

        {/* Status Badge */}
        <div className="flex justify-center mb-6">
          <div className="badge badge-pending text-sm px-4 py-2">
            <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
            Status: Pending Review
          </div>
        </div>

        {/* Info Card */}
        <div className="glass-card p-6 mb-6">
          <h2 className="font-display font-bold text-white mb-4 flex items-center gap-2">
            <User size={18} className="text-brand-400" />
            Registration Details
          </h2>
          <div className="space-y-3">
            {infoItems.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-surface-border/50 last:border-0">
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <Icon size={14} className="text-brand-400/70" />
                  {label}
                </div>
                <span className="text-white text-sm font-medium text-right max-w-[60%] truncate">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* What's next */}
        <div className="glass-card p-5 mb-6 border-brand-500/20">
          <p className="text-sm font-semibold text-brand-400 mb-3">📋 What happens next?</p>
          <div className="space-y-2">
            {[
              'Admin reviews your submitted photos',
              'Your profile gets activated within 24 hours',
              'Face recognition attendance begins automatically',
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3 text-sm text-gray-300">
                <div className="w-5 h-5 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center flex-shrink-0 text-xs text-brand-400 font-bold">
                  {i + 1}
                </div>
                {step}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Link to="/" className="btn-secondary flex-1 justify-center py-3">
            <Home size={16} />
            Register Another
          </Link>
          {navigator.share && (
            <button onClick={handleShare} className="btn-secondary px-4 py-3">
              <Share2 size={16} />
            </button>
          )}
        </div>

        {/* Reference ID */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-600">
            Reference ID: <span className="text-gray-500 font-mono">{student.id}</span>
          </p>
          <p className="text-xs text-gray-600 mt-1">
            Save this ID for future reference
          </p>
        </div>
      </div>
    </div>
  );
};

export default Success;
