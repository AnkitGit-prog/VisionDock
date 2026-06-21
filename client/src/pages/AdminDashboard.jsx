import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Search, Download, LogOut, Trash2, Eye, CheckCircle,
  XCircle, Clock, RefreshCw, ChevronLeft, ChevronRight,
  BarChart3, Camera, Filter, X, Image, ShieldCheck, Loader2, AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from '../components/Toast';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';

// ─── Stats Card ───────────────────────────────────────────────────────────────
const StatsCard = ({ label, value, icon: Icon, color, bg }) => (
  <div className="glass-card p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${bg}`}>
      <Icon size={22} className={color} />
    </div>
    <div>
      <p className="text-2xl font-display font-black text-white">{value ?? '—'}</p>
      <p className="text-xs text-gray-400 font-medium">{label}</p>
    </div>
  </div>
);

// ─── Student Row ──────────────────────────────────────────────────────────────
const StudentRow = ({ student, onView, onDelete, onStatusChange }) => {
  const [isChangingStatus, setIsChangingStatus] = useState(false);

  const statusMap = {
    pending: { label: 'Pending', className: 'badge-pending', icon: Clock },
    active: { label: 'Active', className: 'badge-active', icon: CheckCircle },
    rejected: { label: 'Rejected', className: 'badge-rejected', icon: XCircle },
  };

  const { label, className, icon: StatusIcon } = statusMap[student.status] || statusMap.pending;

  const changeStatus = async (newStatus) => {
    setIsChangingStatus(true);
    try {
      await onStatusChange(student._id, newStatus);
    } finally {
      setIsChangingStatus(false);
    }
  };

  return (
    <tr className="border-b border-surface-border/50 hover:bg-surface-elevated/30 transition-colors group">
      {/* Thumbnail */}
      <td className="px-4 py-3">
        <div className="w-10 h-10 rounded-xl overflow-hidden bg-surface-elevated flex-shrink-0 border border-surface-border">
          {student.thumbnailUrl ? (
            <img src={student.thumbnailUrl} alt={student.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Camera size={16} className="text-gray-600" />
            </div>
          )}
        </div>
      </td>

      {/* Name + Roll */}
      <td className="px-4 py-3">
        <p className="font-medium text-white text-sm">{student.name}</p>
        <p className="text-xs text-gray-500 font-mono">{student.rollNumber}</p>
      </td>

      {/* Branch / Sem */}
      <td className="px-4 py-3 hidden md:table-cell">
        <p className="text-sm text-gray-300">{student.branch}</p>
        <p className="text-xs text-gray-500">Sem {student.semester}</p>
      </td>

      {/* Images */}
      <td className="px-4 py-3 hidden sm:table-cell">
        <div className="flex items-center gap-1.5 text-sm text-gray-300">
          <Image size={14} className="text-brand-400" />
          {student.imageCount}
        </div>
      </td>

      {/* Status */}
      <td className="px-4 py-3">
        <span className={`badge ${className}`}>
          <StatusIcon size={11} />
          {label}
        </span>
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onView(student)}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-surface-elevated transition-all"
            title="View details"
          >
            <Eye size={15} />
          </button>

          {student.status !== 'active' && (
            <button
              onClick={() => changeStatus('active')}
              disabled={isChangingStatus}
              className="p-2 rounded-lg text-gray-400 hover:text-green-400 hover:bg-green-500/10 transition-all"
              title="Activate"
            >
              {isChangingStatus ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle size={15} />}
            </button>
          )}

          {student.status !== 'rejected' && (
            <button
              onClick={() => changeStatus('rejected')}
              disabled={isChangingStatus}
              className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
              title="Reject"
            >
              <XCircle size={15} />
            </button>
          )}

          <button
            onClick={() => onDelete(student)}
            className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </td>
    </tr>
  );
};

// ─── Student Detail Modal ─────────────────────────────────────────────────────
const StudentModal = ({ student, onClose, onDelete, onStatusChange }) => {
  if (!student) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
         onClick={onClose}>
      <div className="glass-card w-full max-w-2xl max-h-[85vh] overflow-y-auto animate-slide-up"
           onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-display font-bold text-white">{student.name}</h2>
              <p className="text-brand-400 font-mono text-sm">{student.rollNumber}</p>
            </div>
            <button onClick={onClose} className="p-2 text-gray-500 hover:text-white transition-colors rounded-lg hover:bg-surface-elevated">
              <X size={20} />
            </button>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {[
              ['Branch', student.branch],
              ['Semester', `Semester ${student.semester}`],
              ['Email', student.email],
              ['Status', student.status],
              ['Photos', `${student.imageCount} images`],
              ['Registered', new Date(student.registrationDate).toLocaleDateString('en-IN')],
            ].map(([label, value]) => (
              <div key={label} className="bg-surface-elevated rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">{label}</p>
                <p className="text-sm font-medium text-white capitalize">{value}</p>
              </div>
            ))}
          </div>

          {/* Photos */}
          {student.imageUrls && student.imageUrls.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-300 mb-3">
                Face Photos ({student.imageUrls.length})
              </h3>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {student.imageUrls.map((img, i) => (
                  <a
                    key={i}
                    href={img.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="image-thumb aspect-square"
                  >
                    <img
                      src={img.url}
                      alt={`Face ${i + 1}`}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 flex-wrap">
            {student.status !== 'active' && (
              <button
                onClick={() => { onStatusChange(student._id, 'active'); onClose(); }}
                className="btn-success flex-1 min-w-[120px]"
              >
                <CheckCircle size={16} /> Activate
              </button>
            )}
            {student.status !== 'rejected' && (
              <button
                onClick={() => { onStatusChange(student._id, 'rejected'); onClose(); }}
                className="btn-danger flex-1 min-w-[120px]"
              >
                <XCircle size={16} /> Reject
              </button>
            )}
            <button
              onClick={() => { onDelete(student); onClose(); }}
              className="btn-danger flex-1 min-w-[120px]"
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Delete Confirm Modal ─────────────────────────────────────────────────────
const DeleteModal = ({ student, onConfirm, onCancel, isDeleting }) => {
  if (!student) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="glass-card w-full max-w-sm p-6 animate-slide-up text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center mx-auto mb-4">
          <Trash2 size={28} className="text-red-400" />
        </div>
        <h3 className="text-xl font-display font-bold text-white mb-2">Delete Student?</h3>
        <p className="text-gray-400 text-sm mb-1">
          <strong className="text-white">{student.name}</strong> ({student.rollNumber})
        </p>
        <p className="text-gray-500 text-xs mb-6">
          This will permanently delete the student and all {student.imageCount} face photos from Cloudinary.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={isDeleting} className="btn-secondary flex-1">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={isDeleting} className="btn-danger flex-1 justify-center py-3">
            {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Admin Dashboard ─────────────────────────────────────────────────────
const AdminDashboard = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalStudents: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [filterBranch, setFilterBranch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);

  // Modals
  const [viewStudent, setViewStudent] = useState(null);
  const [deleteStudent, setDeleteStudent] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (search) params.set('search', search);
      if (filterBranch) params.set('branch', filterBranch);
      if (filterStatus) params.set('status', filterStatus);

      const [studentsRes, statsRes] = await Promise.all([
        api.get(`/admin/students?${params}`),
        api.get('/admin/stats'),
      ]);

      setStudents(studentsRes.data.data);
      setPagination(studentsRes.data.pagination);
      setStats(statsRes.data.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/admin/login');
      } else {
        toast.error('Failed to load students');
      }
    } finally {
      setIsLoading(false);
    }
  }, [page, search, filterBranch, filterStatus, logout, navigate]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleViewStudent = async (student) => {
    try {
      const res = await api.get(`/admin/students/${student._id}`);
      setViewStudent(res.data.data);
    } catch {
      toast.error('Failed to load student details');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/admin/students/${id}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      fetchStudents();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteStudent) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/students/${deleteStudent._id}`);
      toast.success(`${deleteStudent.name} deleted successfully`);
      setDeleteStudent(null);
      fetchStudents();
    } catch {
      toast.error('Failed to delete student');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const res = await api.get('/admin/download', { params: filterStatus ? { status: filterStatus } : {} });
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `face-dataset-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Dataset downloaded successfully');
    } catch {
      toast.error('Failed to download dataset');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
    toast.success('Logged out successfully');
  };

  const clearFilters = () => {
    setSearch(''); setFilterBranch(''); setFilterStatus(''); setPage(1);
  };

  const hasActiveFilters = search || filterBranch || filterStatus;

  return (
    <div className="min-h-screen pt-16 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-black text-white">
              Admin Dashboard
            </h1>
            <p className="text-gray-400 text-sm mt-0.5">
              Welcome, <span className="text-brand-400">{admin?.email}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="btn-secondary text-sm py-2.5"
              id="download-dataset-btn"
            >
              {isDownloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
              Export JSON
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500 transition-all text-sm font-medium"
              id="admin-logout-btn"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatsCard label="Total Students" value={stats.total} icon={Users} color="text-brand-400" bg="bg-brand-500/20" />
            <StatsCard label="Pending Review" value={stats.pending} icon={Clock} color="text-yellow-400" bg="bg-yellow-500/20" />
            <StatsCard label="Active Profiles" value={stats.active} icon={CheckCircle} color="text-green-400" bg="bg-green-500/20" />
            <StatsCard label="Recent (7 days)" value={stats.recentRegistrations} icon={BarChart3} color="text-purple-400" bg="bg-purple-500/20" />
          </div>
        )}

        {/* Filters */}
        <div className="glass-card p-4 mb-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search name, roll number, email..."
                className="form-input pl-9"
                id="student-search"
              />
            </div>

            {/* Branch Filter */}
            <select
              value={filterBranch}
              onChange={(e) => { setFilterBranch(e.target.value); setPage(1); }}
              className="form-input sm:w-36"
              id="filter-branch"
            >
              <option value="">All Branches</option>
              {['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'Other'].map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
              className="form-input sm:w-36"
              id="filter-status"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="rejected">Rejected</option>
            </select>

            {/* Refresh / Clear */}
            <div className="flex gap-2">
              <button onClick={fetchStudents} className="p-3 rounded-xl border border-surface-border text-gray-400 hover:text-white hover:border-gray-500 transition-all" title="Refresh">
                <RefreshCw size={16} />
              </button>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="p-3 rounded-xl border border-surface-border text-gray-400 hover:text-white hover:border-gray-500 transition-all" title="Clear filters">
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Students Table */}
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-surface-border flex items-center justify-between">
            <h2 className="font-display font-bold text-white flex items-center gap-2">
              <Users size={18} className="text-brand-400" />
              Registered Students
              <span className="text-sm text-gray-500 font-normal">({pagination.totalStudents})</span>
            </h2>
          </div>

          {isLoading ? (
            <div className="p-16">
              <LoadingSpinner size="lg" text="Loading students..." className="text-center" />
            </div>
          ) : students.length === 0 ? (
            <div className="p-16 text-center">
              <Users size={40} className="text-gray-700 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">No students found</p>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-sm text-brand-400 hover:text-brand-300 mt-2 transition-colors">
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-border bg-surface-elevated/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-12"></th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Student</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Branch</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Photos</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <StudentRow
                      key={student._id}
                      student={student}
                      onView={handleViewStudent}
                      onDelete={setDeleteStudent}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!isLoading && pagination.totalPages > 1 && (
            <div className="px-4 py-4 border-t border-surface-border flex items-center justify-between">
              <p className="text-xs text-gray-500">
                Page {pagination.currentPage} of {pagination.totalPages} · {pagination.totalStudents} total
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={!pagination.hasPrevPage}
                  className="p-2 rounded-lg border border-surface-border text-gray-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={!pagination.hasNextPage}
                  className="p-2 rounded-lg border border-surface-border text-gray-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <StudentModal
        student={viewStudent}
        onClose={() => setViewStudent(null)}
        onDelete={setDeleteStudent}
        onStatusChange={handleStatusChange}
      />
      <DeleteModal
        student={deleteStudent}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteStudent(null)}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default AdminDashboard;
