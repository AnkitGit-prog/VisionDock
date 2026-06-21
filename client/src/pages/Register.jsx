import { useState, useCallback, useRef } from 'react';
import { User, BookOpen, Mail, Hash, GitBranch, ChevronRight, ChevronLeft, Camera, Upload, CheckCircle, Loader2, AlertCircle, Search } from 'lucide-react';
import FaceCapture from '../components/FaceCapture';
import ImageUpload from '../components/ImageUpload';
import { toast } from '../components/Toast';
import api from '../api/axios';
import { compressImage } from '../utils/imageUtils';
import { useNavigate } from 'react-router-dom';

const BRANCHES = ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'Other'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

// ─── Step 1: Personal Info Form ───────────────────────────────────────────────
const PersonalInfoStep = ({ formData, setFormData, errors, setErrors, onNext }) => {
  const [checkingRoll, setCheckingRoll] = useState(false);
  const [rollStatus, setRollStatus] = useState(null); // null | 'available' | 'taken'

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2)
      newErrors.name = 'Full name must be at least 2 characters';
    if (!formData.rollNumber.trim())
      newErrors.rollNumber = 'Roll number is required';
    else if (!/^[A-Z0-9\-\/]+$/i.test(formData.rollNumber))
      newErrors.rollNumber = 'Invalid characters in roll number';
    if (!formData.branch)
      newErrors.branch = 'Please select your branch';
    if (!formData.semester)
      newErrors.semester = 'Please select your semester';
    if (!formData.email.trim())
      newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email))
      newErrors.email = 'Please enter a valid email address';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const checkRollAvailability = async () => {
    if (!formData.rollNumber.trim()) {
      toast.warning('Please enter a roll number first');
      return;
    }
    setCheckingRoll(true);
    setRollStatus(null);
    try {
      const res = await api.get(`/students/status?rollNumber=${formData.rollNumber.trim()}`);
      if (res.data.registered) {
        setRollStatus('taken');
        setErrors((prev) => ({ ...prev, rollNumber: 'This roll number is already registered.' }));
      } else {
        setRollStatus('available');
        setErrors((prev) => { const e = { ...prev }; delete e.rollNumber; return e; });
        toast.success('Roll number is available!');
      }
    } catch {
      toast.error('Could not check availability. Please continue.');
    } finally {
      setCheckingRoll(false);
    }
  };

  const handleNext = () => {
    if (validate()) onNext();
  };

  const update = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => { const e = { ...prev }; delete e[field]; return e; });
    if (field === 'rollNumber') setRollStatus(null);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-display font-bold text-white">Personal Information</h2>
        <p className="text-gray-400 text-sm mt-1">Fill in your details accurately as per college records</p>
      </div>

      {/* Full Name */}
      <div>
        <label className="form-label">
          <User size={14} className="inline mr-1.5 opacity-70" />
          Full Name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={update('name')}
          placeholder="e.g., Rahul Kumar Sharma"
          className={`form-input ${errors.name ? 'border-red-500/60 focus:border-red-500' : ''}`}
          id="reg-name"
        />
        {errors.name && <p className="form-error"><AlertCircle size={12} />{errors.name}</p>}
      </div>

      {/* Roll Number + Check */}
      <div>
        <label className="form-label">
          <Hash size={14} className="inline mr-1.5 opacity-70" />
          Roll Number <span className="text-red-400">*</span>
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={formData.rollNumber}
              onChange={update('rollNumber')}
              placeholder="e.g., CSE2021001"
              className={`form-input uppercase ${errors.rollNumber ? 'border-red-500/60 focus:border-red-500' : rollStatus === 'available' ? 'border-green-500/60' : ''}`}
              id="reg-rollnumber"
            />
            {rollStatus === 'available' && (
              <CheckCircle size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400" />
            )}
          </div>
          <button
            type="button"
            onClick={checkRollAvailability}
            disabled={checkingRoll || !formData.rollNumber.trim()}
            className="px-4 py-2.5 rounded-xl border border-brand-500/40 text-brand-400 hover:bg-brand-500/10 hover:border-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm font-medium flex items-center gap-1.5 whitespace-nowrap"
          >
            {checkingRoll ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
            Check
          </button>
        </div>
        {errors.rollNumber && <p className="form-error"><AlertCircle size={12} />{errors.rollNumber}</p>}
        {rollStatus === 'taken' && !errors.rollNumber && (
          <p className="form-error"><AlertCircle size={12} />This roll number is already registered</p>
        )}
      </div>

      {/* Branch + Semester row */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">
            <GitBranch size={14} className="inline mr-1.5 opacity-70" />
            Branch <span className="text-red-400">*</span>
          </label>
          <select
            value={formData.branch}
            onChange={update('branch')}
            className={`form-input ${errors.branch ? 'border-red-500/60' : ''}`}
            id="reg-branch"
          >
            <option value="">Select Branch</option>
            {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          {errors.branch && <p className="form-error"><AlertCircle size={12} />{errors.branch}</p>}
        </div>

        <div>
          <label className="form-label">
            <BookOpen size={14} className="inline mr-1.5 opacity-70" />
            Semester <span className="text-red-400">*</span>
          </label>
          <select
            value={formData.semester}
            onChange={update('semester')}
            className={`form-input ${errors.semester ? 'border-red-500/60' : ''}`}
            id="reg-semester"
          >
            <option value="">Select Semester</option>
            {SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}
          </select>
          {errors.semester && <p className="form-error"><AlertCircle size={12} />{errors.semester}</p>}
        </div>
      </div>

      {/* Email */}
      <div>
        <label className="form-label">
          <Mail size={14} className="inline mr-1.5 opacity-70" />
          Email Address <span className="text-red-400">*</span>
        </label>
        <input
          type="email"
          value={formData.email}
          onChange={update('email')}
          placeholder="your.email@college.edu"
          className={`form-input ${errors.email ? 'border-red-500/60 focus:border-red-500' : ''}`}
          id="reg-email"
        />
        {errors.email && <p className="form-error"><AlertCircle size={12} />{errors.email}</p>}
      </div>

      <button
        onClick={handleNext}
        disabled={rollStatus === 'taken'}
        className="btn-primary w-full py-3.5 text-base"
        id="reg-next-btn"
      >
        Continue to Face Registration
        <ChevronRight size={18} />
      </button>
    </div>
  );
};

// ─── Step 2: Face Registration ────────────────────────────────────────────────
const FaceRegistrationStep = ({ onBack, onSubmit, isSubmitting, formData }) => {
  const [activeTab, setActiveTab] = useState('webcam');
  const [webcamFiles, setWebcamFiles] = useState([]);
  const [uploadFiles, setUploadFiles] = useState([]);
  const [submitError, setSubmitError] = useState('');

  const allFiles = activeTab === 'webcam' ? webcamFiles : uploadFiles;
  const hasEnough = allFiles.length >= 5;

  const handleSubmit = () => {
    setSubmitError('');
    if (allFiles.length < 5) {
      setSubmitError(`Please provide at least 5 face photos. You have ${allFiles.length}.`);
      return;
    }
    onSubmit(allFiles);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="text-center mb-4">
        <h2 className="text-2xl font-display font-bold text-white">Face Registration</h2>
        <p className="text-gray-400 text-sm mt-1">
          Registering as: <span className="text-brand-300 font-medium">{formData.name}</span> · {formData.rollNumber}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl bg-surface-elevated border border-surface-border p-1 gap-1">
        {[
          { id: 'webcam', label: 'Webcam Capture', icon: Camera },
          { id: 'upload', label: 'Upload Photos', icon: Upload },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium text-sm transition-all duration-300 ${
              activeTab === id
                ? 'bg-brand-600 text-white shadow-lg'
                : 'text-gray-400 hover:text-white hover:bg-surface-border'
            }`}
            id={`tab-${id}`}
          >
            <Icon size={16} />
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{id === 'webcam' ? 'Camera' : 'Upload'}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'webcam' ? (
        <FaceCapture onPhotosChange={setWebcamFiles} />
      ) : (
        <ImageUpload onFilesChange={setUploadFiles} />
      )}

      {/* Submit Error */}
      {submitError && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 flex items-start gap-2">
          <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-400">{submitError}</p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-3 pt-2">
        <button onClick={onBack} disabled={isSubmitting} className="btn-secondary flex-shrink-0">
          <ChevronLeft size={18} /> Back
        </button>
        <button
          onClick={handleSubmit}
          disabled={isSubmitting || !hasEnough}
          className="btn-primary flex-1 py-3.5 text-base"
          id="reg-submit-btn"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Uploading & Registering...
            </>
          ) : (
            <>
              <CheckCircle size={18} />
              Complete Registration ({allFiles.length} photos)
            </>
          )}
        </button>
      </div>

      {isSubmitting && (
        <div className="text-center">
          <p className="text-xs text-gray-500 animate-pulse">
            Uploading {allFiles.length} photos to secure cloud storage... This may take a moment.
          </p>
        </div>
      )}
    </div>
  );
};

// ─── Main Register Page ───────────────────────────────────────────────────────
const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    branch: '',
    semester: '',
    email: '',
  });
  const [errors, setErrors] = useState({});

  const handleSubmit = async (imageFiles) => {
    setIsSubmitting(true);
    try {
      // ── Compress images client-side before uploading ──
      toast.info(`Compressing ${imageFiles.length} photos...`, 3000);
      const compressed = await Promise.all(
        imageFiles.map((file) => compressImage(file, 480, 0.65))
      );

      const data = new FormData();
      data.append('name', formData.name.trim());
      data.append('rollNumber', formData.rollNumber.trim().toUpperCase());
      data.append('branch', formData.branch);
      data.append('semester', formData.semester);
      data.append('email', formData.email.trim().toLowerCase());

      compressed.forEach((file) => {
        data.append('images', file);
      });

      toast.info('Uploading to cloud... please wait ☁️', 15000);

      const response = await api.post('/students/register', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`Upload: ${percent}%`);
        },
      });

      navigate('/success', { state: { student: response.data.data } });
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Registration failed. Please try again.';
      toast.error(message, 8000);

      // Handle duplicate roll number/email
      if (error.response?.status === 409) {
        const field = error.response.data?.field;
        if (field === 'rollNumber' || field === 'email') {
          setStep(1);
          toast.error(`Registration conflict: ${message}. Please check your details.`);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4" style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%)' }}>
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-80 h-80 rounded-full opacity-10 blur-3xl"
             style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
        <div className="absolute bottom-1/4 -right-32 w-80 h-80 rounded-full opacity-10 blur-3xl"
             style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />
      </div>

      <div className="relative max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-sm font-medium mb-4">
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            Registration Open
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-black text-white">
            Face <span className="text-gradient-brand">Registration</span>
          </h1>
          <p className="text-gray-400 mt-2 text-sm sm:text-base">
            Smart Attendance System • AI-Powered Tracking
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[
            { num: 1, label: 'Personal Info' },
            { num: 2, label: 'Face Photos' },
          ].map(({ num, label }, i) => (
            <div key={num} className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`step-circle ${step > num ? 'completed' : step === num ? 'active' : 'inactive'}`}>
                  {step > num ? <CheckCircle size={18} className="text-white" /> : num}
                </div>
                <span className={`text-sm font-medium hidden sm:block ${step === num ? 'text-white' : 'text-gray-500'}`}>
                  {label}
                </span>
              </div>
              {i === 0 && (
                <div className={`h-px w-12 sm:w-20 transition-all duration-500 ${step > 1 ? 'bg-brand-500' : 'bg-surface-border'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="glass-card p-6 sm:p-8">
          {step === 1 ? (
            <PersonalInfoStep
              formData={formData}
              setFormData={setFormData}
              errors={errors}
              setErrors={setErrors}
              onNext={() => setStep(2)}
            />
          ) : (
            <FaceRegistrationStep
              formData={formData}
              onBack={() => setStep(1)}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
            />
          )}
        </div>

        {/* Footer Note */}
        <p className="text-center text-xs text-gray-600 mt-6">
          🔒 Your data is securely stored and used only for attendance purposes.
        </p>
      </div>
    </div>
  );
};

export default Register;
