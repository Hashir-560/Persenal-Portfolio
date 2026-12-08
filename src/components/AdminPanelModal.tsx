import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Edit3,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import type { ProjectEntry } from '../data/portfolio';
import { readAndCompressImage } from '../utils/imageUpload';
import { getSafeImageSrc } from '../utils/url';

export interface AdminStatus {
  configured: boolean;
  envManaged: boolean;
  authenticated: boolean;
  email: string | null;
}

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  token: string | null;
  adminStatus: AdminStatus;
  projects: ProjectEntry[];
  portraitUrl: string | null;
  onAuthSuccess: (token: string, email: string) => void;
  onLogout: () => void;
  onRefreshData: () => Promise<void>;
  onRefreshStatus: () => Promise<void>;
}

type AdminTab = 'work' | 'security';

async function parseJsonSafe(res: Response): Promise<Record<string, unknown>> {
  try {
    const parsed = (await res.json()) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function AdminPanelModal({
  isOpen,
  onClose,
  token,
  adminStatus,
  projects,
  portraitUrl,
  onAuthSuccess,
  onLogout,
  onRefreshData,
  onRefreshStatus,
}: AdminPanelModalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('work');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Project form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Web Application');
  const [statusText, setStatusText] = useState('Completed');
  const [description, setDescription] = useState('');
  const [technologies, setTechnologies] = useState('React, Node.js, Tailwind CSS');
  const [url, setUrl] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [previewLoadError, setPreviewLoadError] = useState(false);
  const [workMessage, setWorkMessage] = useState('');
  const [workError, setWorkError] = useState('');
  const [workBusy, setWorkBusy] = useState(false);

  // Credentials update form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [credMessage, setCredMessage] = useState('');
  const [credError, setCredError] = useState('');
  const [credBusy, setCredBusy] = useState(false);

  // Portrait upload state
  const [portraitBusy, setPortraitBusy] = useState(false);
  const [portraitMsg, setPortraitMsg] = useState('');

  const projectFileRef = useRef<HTMLInputElement | null>(null);
  const portraitFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (adminStatus.email) {
      setNewEmail(adminStatus.email);
    }
  }, [adminStatus.email]);

  useEffect(() => {
    if (!isOpen || !adminStatus.authenticated) {
      setAuthError('');
      setAuthPassword('');
      setAuthConfirmPassword('');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setWorkError('');
      setWorkMessage('');
      setCredError('');
      setCredMessage('');
      setPortraitMsg('');
    }
  }, [isOpen, adminStatus.authenticated]);

  const safePreviewImgSrc = getSafeImageSrc(previewImage || imageUrlInput.trim());
  const safePortraitPreviewSrc = getSafeImageSrc(portraitUrl);

  useEffect(() => {
    setPreviewLoadError(false);
  }, [safePreviewImgSrc]);

  const handleSessionExpired = async () => {
    onLogout();
    setAuthError('Your admin session expired. Please sign in again.');
    await onRefreshStatus();
  };

  const resetProjectForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Web Application');
    setStatusText('Completed');
    setDescription('');
    setTechnologies('React, Node.js, Tailwind CSS');
    setUrl('');
    setPreviewImage(null);
    setImageUrlInput('');
    setPreviewLoadError(false);
  };

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (authPassword !== authConfirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok || typeof data.token !== 'string' || typeof data.email !== 'string') {
        setAuthError(
          typeof data.error === 'string' ? data.error : 'Could not create admin account.',
        );
        await onRefreshStatus();
        return;
      }
      setAuthPassword('');
      setAuthConfirmPassword('');
      onAuthSuccess(data.token, data.email);
      await onRefreshStatus();
    } catch {
      setAuthError('Network error while setting up admin account.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok || typeof data.token !== 'string' || typeof data.email !== 'string') {
        setAuthError(typeof data.error === 'string' ? data.error : 'Invalid email or password.');
        return;
      }
      setAuthPassword('');
      onAuthSuccess(data.token, data.email);
      await onRefreshStatus();
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleProjectImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setWorkError('');
      const compressed = await readAndCompressImage(file, 1280, 0.85);
      setPreviewImage(compressed);
      setImageUrlInput('');
    } catch (err) {
      setWorkError(err instanceof Error ? err.message : 'Unable to read image.');
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setWorkError('');
    setWorkMessage('');

    if (!title.trim() || !description.trim()) {
      setWorkError('Please provide both a project title and description.');
      return;
    }

    const techArray = technologies
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const chosenImage = previewImage || imageUrlInput.trim() || null;

    setWorkBusy(true);
    try {
      const endpoint = editingId
        ? `/api/admin/projects/${encodeURIComponent(editingId)}`
        : '/api/admin/projects';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          category: category.trim() || 'Web Application',
          status: statusText.trim() || 'Completed',
          description: description.trim(),
          technologies: techArray,
          url: url.trim() || null,
          previewImage: chosenImage,
        }),
      });
      if (res.status === 401) {
        await handleSessionExpired();
        return;
      }
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        setWorkError(
          typeof data.error === 'string'
            ? data.error
            : res.status === 413
              ? 'Image file is too large. Please pick a smaller image.'
              : 'Could not save project.',
        );
        return;
      }

      setWorkMessage(editingId ? 'Project updated.' : 'New project published.');
      resetProjectForm();
      await onRefreshData();
    } catch {
      setWorkError('Network error while saving project.');
    } finally {
      setWorkBusy(false);
    }
  };

  const handleStartEdit = (project: ProjectEntry) => {
    const isExternalImg = Boolean(
      project.previewImage && /^https?:\/\//i.test(project.previewImage.trim()),
    );
    setEditingId(project.id);
    setTitle(project.title);
    setCategory(project.categoryTag);
    setStatusText(project.status);
    setDescription(project.description);
    setTechnologies(project.technologies.join(', '));
    setUrl(project.url || '');
    setPreviewImage(isExternalImg ? null : project.previewImage || null);
    setImageUrlInput(isExternalImg ? project.previewImage || '' : '');
    setPreviewLoadError(false);
    setWorkError('');
    setWorkMessage('');
  };

  const handleDeleteProject = async (id: string) => {
    if (!token) return;
    setWorkError('');
    setWorkMessage('');
    setWorkBusy(true);
    try {
      const res = await fetch(`/api/admin/projects/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        await handleSessionExpired();
        return;
      }
      if (!res.ok) {
        const data = await parseJsonSafe(res);
        setWorkError(typeof data.error === 'string' ? data.error : 'Could not remove project.');
        return;
      }
      if (editingId === id) resetProjectForm();
      setWorkMessage('Project removed from portfolio.');
      await onRefreshData();
    } catch {
      setWorkError('Network error while deleting project.');
    } finally {
      setWorkBusy(false);
    }
  };

  const handleRestoreDefaults = async () => {
    if (!token) return;
    setWorkBusy(true);
    setWorkError('');
    setWorkMessage('');
    try {
      const res = await fetch('/api/admin/projects/restore-defaults', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        await handleSessionExpired();
        return;
      }
      if (!res.ok) {
        const data = await parseJsonSafe(res);
        setWorkError(
          typeof data.error === 'string' ? data.error : 'Could not restore default projects.',
        );
        return;
      }
      resetProjectForm();
      setWorkMessage('Default projects restored.');
      await onRefreshData();
    } catch {
      setWorkError('Network error while restoring defaults.');
    } finally {
      setWorkBusy(false);
    }
  };

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !token) return;

    setPortraitBusy(true);
    setPortraitMsg('');
    try {
      const dataUrl = await readAndCompressImage(file, 900, 0.86);
      const res = await fetch('/api/admin/portrait', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ portraitUrl: dataUrl }),
      });
      if (res.status === 401) {
        await handleSessionExpired();
        return;
      }
      if (res.ok) {
        setPortraitMsg('Portrait updated.');
        await onRefreshData();
      } else {
        const data = await parseJsonSafe(res);
        setPortraitMsg(
          typeof data.error === 'string' ? data.error : 'Could not update portrait.',
        );
      }
    } catch (err) {
      setPortraitMsg(err instanceof Error ? err.message : 'Unable to upload portrait.');
    } finally {
      setPortraitBusy(false);
    }
  };

  const handleClearPortrait = async () => {
    if (!token) return;
    setPortraitBusy(true);
    setPortraitMsg('');
    try {
      const res = await fetch('/api/admin/portrait', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ portraitUrl: null }),
      });
      if (res.status === 401) {
        await handleSessionExpired();
        return;
      }
      if (res.ok) {
        setPortraitMsg('Portrait removed.');
        await onRefreshData();
      } else {
        const data = await parseJsonSafe(res);
        setPortraitMsg(
          typeof data.error === 'string' ? data.error : 'Could not remove portrait.',
        );
      }
    } catch {
      setPortraitMsg('Network error while removing portrait.');
    } finally {
      setPortraitBusy(false);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setCredError('');
    setCredMessage('');

    if (!currentPassword) {
      setCredError('Enter your current password to verify changes.');
      return;
    }

    const emailChanged =
      newEmail.trim().toLowerCase() !== (adminStatus.email ?? '').trim().toLowerCase() &&
      newEmail.trim().length > 0;

    if (!emailChanged && !newPassword) {
      setCredError('Enter a new email or a new password to update.');
      return;
    }

    if (newPassword && newPassword !== confirmNewPassword) {
      setCredError('New passwords do not match.');
      return;
    }

    if (newPassword && newPassword.length < 6) {
      setCredError('New password must be at least 6 characters.');
      return;
    }

    setCredBusy(true);
    try {
      const res = await fetch('/api/admin/credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newEmail: emailChanged ? newEmail.trim() : undefined,
          newPassword: newPassword || undefined,
        }),
      });
      if (res.status === 401) {
        const data = await parseJsonSafe(res);
        if (
          typeof data.error === 'string' &&
          data.error.toLowerCase().includes('current password')
        ) {
          setCredError(data.error);
          return;
        }
        await handleSessionExpired();
        return;
      }
      const data = await parseJsonSafe(res);
      if (!res.ok || typeof data.token !== 'string' || typeof data.email !== 'string') {
        setCredError(typeof data.error === 'string' ? data.error : 'Unable to update credentials.');
        return;
      }

      onAuthSuccess(data.token, data.email);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setCredMessage('Email and password updated securely.');
      await onRefreshStatus();
    } catch {
      setCredError('Network error while updating credentials.');
    } finally {
      setCredBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 bg-scrim/90 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-panel-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="luxury-surface bg-surface-charcoal border border-accent/25 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Bar */}
            <div className="px-6 py-4 border-b border-ink/10 flex items-center justify-between gap-4 bg-surface-container-lowest">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-accent" />
                <h2
                  id="admin-panel-title"
                  className="font-display text-sm uppercase tracking-[0.2em] font-bold text-ink"
                >
                  Admin Studio
                </h2>
                {adminStatus.authenticated && adminStatus.email && (
                  <span className="hidden sm:inline text-xs text-ink-muted">
                    · {adminStatus.email}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {adminStatus.authenticated && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-ink/15 text-xs uppercase tracking-widest text-ink-secondary hover:text-ink hover:border-accent transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5 text-accent" />
                    <span>Sign Out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin panel"
                  className="p-1.5 text-ink-muted hover:text-ink transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              {!adminStatus.configured ? (
                /* First-Run Setup Form */
                <form onSubmit={handleFirstRunSetup} className="max-w-md mx-auto space-y-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent font-semibold">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Initial Owner Setup</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-ink">
                      Create Your Admin Access
                    </h3>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      Set your private email and password. Once saved, only you can add or edit
                      projects—visitors will only see a read-only portfolio.
                    </p>
                  </div>

                  {authError && (
                    <div className="border border-accent/40 bg-scrim px-3 py-2 text-xs text-accent">
                      {authError}
                    </div>
                  )}

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-ink-muted mb-1">
                        Admin Email
                      </label>
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="hashirghouri839@gmail.com"
                        className="w-full bg-scrim border border-ink/20 focus:border-accent px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-dim outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-ink-muted mb-1">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full bg-scrim border border-ink/20 focus:border-accent px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-dim outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-ink-muted mb-1">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={authConfirmPassword}
                        onChange={(e) => setAuthConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        className="w-full bg-scrim border border-ink/20 focus:border-accent px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-dim outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full py-3 bg-accent text-accent-contrast text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {authBusy ? 'Creating Account...' : 'Activate Owner Access'}
                  </button>
                </form>
              ) : !adminStatus.authenticated ? (
                /* Sign In Gate */
                <form onSubmit={handleLogin} className="max-w-md mx-auto space-y-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent font-semibold">
                      <KeyRound className="w-4 h-4" />
                      <span>Owner Verification</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-ink">
                      Sign In to Manage Work
                    </h3>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      Public visitors can browse your portfolio in view-only mode. Sign in with your
                      admin email and password to add or update work.
                    </p>
                  </div>

                  {authError && (
                    <div className="border border-accent/40 bg-scrim px-3 py-2 text-xs text-accent">
                      {authError}
                    </div>
                  )}

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-ink-muted mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="Enter admin email"
                        className="w-full bg-scrim border border-ink/20 focus:border-accent px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-dim outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-ink-muted mb-1">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="Enter admin password"
                        className="w-full bg-scrim border border-ink/20 focus:border-accent px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-dim outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full py-3 bg-accent text-accent-contrast text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {authBusy ? 'Verifying...' : 'Sign In'}
                  </button>
                </form>
              ) : (
                /* Authenticated Owner Dashboard */
                <div className="space-y-6">
                  {/* Tab Selector */}
                  <div className="flex flex-wrap items-center gap-2 border-b border-ink/10 pb-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('work')}
                      className={`px-4 py-2 text-xs font-semibold uppercase tracking-widest transition-colors ${
                        activeTab === 'work'
                          ? 'bg-accent text-accent-contrast'
                          : 'bg-surface-container text-ink-secondary hover:text-ink'
                      }`}
                    >
                      Manage Work ({projects.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('security')}
                      className={`px-4 py-2 text-xs font-semibold uppercase tracking-widest transition-colors ${
                        activeTab === 'security'
                          ? 'bg-accent text-accent-contrast'
                          : 'bg-surface-container text-ink-secondary hover:text-ink'
                      }`}
                    >
                      Profile &amp; Account Security
                    </button>
                  </div>

                  {activeTab === 'work' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Left: Add / Edit Work Form */}
                      <form onSubmit={handleSaveProject} className="lg:col-span-7 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-lg font-bold uppercase text-ink flex items-center gap-2">
                            {editingId ? <Edit3 className="w-4 h-4 text-accent" /> : <Plus className="w-4 h-4 text-accent" />}
                            <span>{editingId ? 'Edit Selected Work' : 'Add New Work'}</span>
                          </h3>
                          {editingId && (
                            <button
                              type="button"
                              onClick={resetProjectForm}
                              className="text-xs uppercase tracking-widest text-ink-muted hover:text-ink"
                            >
                              Cancel Edit
                            </button>
                          )}
                        </div>

                        {workError && (
                          <div className="border border-accent/40 bg-scrim px-3 py-2 text-xs text-accent">
                            {workError}
                          </div>
                        )}
                        {workMessage && (
                          <div className="border border-accent/40 bg-surface-container px-3 py-2 text-xs text-ink flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-accent" />
                            <span>{workMessage}</span>
                          </div>
                        )}

                        <div className="space-y-3">
                          <div>
                            <label className="block text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                              Project Title *
                            </label>
                            <input
                              type="text"
                              required
                              value={title}
                              onChange={(e) => setTitle(e.target.value)}
                              placeholder="e.g. FrameStudio v2"
                              className="w-full bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-sm text-ink outline-none"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                                Category
                              </label>
                              <input
                                type="text"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-sm text-ink outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                                Status
                              </label>
                              <input
                                type="text"
                                value={statusText}
                                onChange={(e) => setStatusText(e.target.value)}
                                className="w-full bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-sm text-ink outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                              Description *
                            </label>
                            <textarea
                              required
                              rows={3}
                              value={description}
                              onChange={(e) => setDescription(e.target.value)}
                              placeholder="Describe the project..."
                              className="w-full bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-sm text-ink outline-none resize-none"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                                Technologies
                              </label>
                              <input
                                type="text"
                                value={technologies}
                                onChange={(e) => setTechnologies(e.target.value)}
                                placeholder="React, Node.js, MongoDB"
                                className="w-full bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-sm text-ink outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                                Project URL (Optional)
                              </label>
                              <input
                                type="url"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                placeholder="https://..."
                                className="w-full bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-sm text-ink outline-none"
                              />
                            </div>
                          </div>

                          {/* Project Image Upload */}
                          <div className="border border-ink/15 bg-scrim/60 p-3 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] uppercase tracking-widest text-ink-muted">
                                Project Preview Image
                              </span>
                              {(previewImage || imageUrlInput) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPreviewImage(null);
                                    setImageUrlInput('');
                                  }}
                                  className="text-[10px] uppercase tracking-widest text-ink-muted hover:text-ink"
                                >
                                  Clear
                                </button>
                              )}
                            </div>

                            <input
                              ref={projectFileRef}
                              type="file"
                              accept="image/*"
                              onChange={handleProjectImagePick}
                              className="hidden"
                            />

                            <div className="flex flex-col sm:flex-row gap-2">
                              <button
                                type="button"
                                onClick={() => projectFileRef.current?.click()}
                                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-accent text-accent-contrast text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity shrink-0"
                              >
                                <Upload className="w-3.5 h-3.5" />
                                <span>Upload Image</span>
                              </button>
                              <input
                                type="text"
                                value={imageUrlInput}
                                onChange={(e) => {
                                  setImageUrlInput(e.target.value);
                                  setPreviewImage(null);
                                }}
                                placeholder="or paste direct image URL"
                                className="flex-1 bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-xs text-ink outline-none"
                              />
                            </div>

                            {safePreviewImgSrc && !previewLoadError && (
                              <div className="aspect-video w-full overflow-hidden border border-ink/15 bg-surface-container">
                                <img
                                  src={safePreviewImgSrc}
                                  alt="Preview"
                                  onError={() => setPreviewLoadError(true)}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={workBusy}
                          className="w-full py-2.5 bg-accent text-accent-contrast font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          {workBusy
                            ? 'Saving...'
                            : editingId
                              ? 'Update Project'
                              : 'Publish Work to Portfolio'}
                        </button>
                      </form>

                      {/* Right: Existing Projects List */}
                      <div className="lg:col-span-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-ink-secondary">
                            Published Projects
                          </h3>
                          <button
                            type="button"
                            onClick={handleRestoreDefaults}
                            disabled={workBusy}
                            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-ink-muted hover:text-accent transition-colors"
                            title="Restore built-in projects"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset Defaults</span>
                          </button>
                        </div>

                        <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                          {projects.map((item) => (
                            <div
                              key={item.id}
                              className="p-3 bg-surface-container border border-ink/10 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="text-[10px] uppercase tracking-widest text-accent">
                                  {item.index} · {item.status}
                                </div>
                                <div className="font-display text-sm font-semibold text-ink truncate">
                                  {item.title}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleStartEdit(item)}
                                  className="p-1.5 border border-ink/15 text-ink-secondary hover:text-accent hover:border-accent transition-colors"
                                  aria-label={`Edit ${item.title}`}
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProject(item.id)}
                                  className="p-1.5 border border-ink/15 text-ink-muted hover:text-ink hover:border-accent transition-colors"
                                  aria-label={`Delete ${item.title}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Profile Photo + Change Admin Email & Password */
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Portrait Management */}
                      <div className="lg:col-span-5 space-y-4 bg-surface-container border border-ink/10 p-5">
                        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-accent font-semibold">
                          <User className="w-4 h-4" />
                          <span>Owner Portrait Photo</span>
                        </div>
                        <p className="text-xs text-ink-muted leading-relaxed">
                          Upload your personal portrait for the About section. Visitors only see the
                          finished photo.
                        </p>

                        <input
                          ref={portraitFileRef}
                          type="file"
                          accept="image/*"
                          onChange={handlePortraitUpload}
                          className="hidden"
                        />

                        {safePortraitPreviewSrc ? (
                          <div className="aspect-[3/4] max-h-56 w-full overflow-hidden border border-ink/15 bg-scrim">
                            <img
                              src={safePortraitPreviewSrc}
                              alt="Owner portrait"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="h-36 border border-dashed border-ink/20 bg-scrim flex items-center justify-center text-xs uppercase tracking-widest text-ink-dim">
                            No Portrait Uploaded
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={portraitBusy}
                            onClick={() => portraitFileRef.current?.click()}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-accent text-accent-contrast text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{portraitUrl ? 'Change Photo' : 'Upload Photo'}</span>
                          </button>
                          {portraitUrl && (
                            <button
                              type="button"
                              disabled={portraitBusy}
                              onClick={handleClearPortrait}
                              className="px-3 py-2 border border-ink/20 text-xs uppercase tracking-widest text-ink-muted hover:text-ink hover:border-accent transition-colors"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        {portraitMsg && <p className="text-xs text-accent">{portraitMsg}</p>}
                      </div>

                      {/* Change Email & Password Form */}
                      <form onSubmit={handleUpdateCredentials} className="lg:col-span-7 space-y-4">
                        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-accent font-semibold">
                          <KeyRound className="w-4 h-4" />
                          <span>Update Admin Email &amp; Password</span>
                        </div>

                        {adminStatus.envManaged && (
                          <div className="border border-accent/35 bg-scrim p-3 text-xs text-ink-secondary">
                            Credentials are currently set via environment variables (
                            <code>PORTFOLIO_ADMIN_EMAIL</code> /{' '}
                            <code>PORTFOLIO_ADMIN_PASSWORD</code>). Remove those secrets to edit
                            credentials here.
                          </div>
                        )}

                        {credError && (
                          <div className="border border-accent/40 bg-scrim px-3 py-2 text-xs text-accent">
                            {credError}
                          </div>
                        )}
                        {credMessage && (
                          <div className="border border-accent/40 bg-surface-container px-3 py-2 text-xs text-ink flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-accent" />
                            <span>{credMessage}</span>
                          </div>
                        )}

                        <div className="space-y-3">
                          <div>
                            <label className="block text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                              Current Password *
                            </label>
                            <input
                              type="password"
                              required
                              disabled={adminStatus.envManaged}
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              placeholder="Enter current password"
                              className="w-full bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-sm text-ink outline-none disabled:opacity-50"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                              Admin Email
                            </label>
                            <input
                              type="email"
                              disabled={adminStatus.envManaged}
                              value={newEmail}
                              onChange={(e) => setNewEmail(e.target.value)}
                              placeholder="Enter new email"
                              className="w-full bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-sm text-ink outline-none disabled:opacity-50"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                                New Password (Optional)
                              </label>
                              <input
                                type="password"
                                disabled={adminStatus.envManaged}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Leave blank to keep current"
                                className="w-full bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-sm text-ink outline-none disabled:opacity-50"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                                Confirm New Password
                              </label>
                              <input
                                type="password"
                                disabled={adminStatus.envManaged}
                                value={confirmNewPassword}
                                onChange={(e) => setConfirmNewPassword(e.target.value)}
                                placeholder="Repeat new password"
                                className="w-full bg-scrim border border-ink/20 focus:border-accent px-3 py-2 text-sm text-ink outline-none disabled:opacity-50"
                              />
                            </div>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={credBusy || adminStatus.envManaged}
                          className="w-full py-2.5 bg-accent text-accent-contrast font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          {credBusy ? 'Updating Credentials...' : 'Save New Email & Password'}
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
