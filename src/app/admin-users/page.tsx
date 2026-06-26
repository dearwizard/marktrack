'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/components/AuthProvider';
import { fetchAllUsers, updateUserStatus } from '@/lib/admin';
import { registerWithEmail } from '@/lib/auth';

function formatDate(value: any) {
  if (value?.toDate instanceof Function) return value.toDate().toLocaleDateString();
  if (typeof value === 'string' || value instanceof Date) return new Date(value).toLocaleDateString();
  return '—';
}

export default function AdminUsersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingStatusUid, setUpdatingStatusUid] = useState<string | null>(null);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<{ fullName: string; email: string; password: string } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
      return;
    }
    if (!loading && user?.role !== 'admin') {
      router.replace('/login');
      return;
    }
    if (!loading && user?.role === 'admin') {
      const load = async () => {
        try {
          const fetchedUsers = await fetchAllUsers();
          setUsers(fetchedUsers);
        } catch (error) {
          console.error(error);
        } finally {
          setLoadingData(false);
        }
      };
      load();
    }
  }, [loading, router, user]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (!formData.fullName || !formData.email || !formData.password) {
        setError('All fields are required.');
        setIsSubmitting(false);
        return;
      }

      await registerWithEmail(formData.fullName, formData.email, formData.password, 'marketer');
      
      const fetchedUsers = await fetchAllUsers();
      setUsers(fetchedUsers);

      // Show credentials modal without signing out
      setCreatedCredentials({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
      });
      setShowCredentialsModal(true);
      setShowModal(false);
      setFormData({ fullName: '', email: '', password: '' });
    } catch (err: any) {
      setError(err.message || 'Failed to create account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (uid: string, currentDisabled: boolean) => {
    setUpdatingStatusUid(uid);
    try {
      await updateUserStatus(uid, !currentDisabled);
      // Update the local state
      setUsers(users.map(u => u.uid === uid ? { ...u, disabled: !currentDisabled } : u));
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setUpdatingStatusUid(null);
    }
  };

  const handleCopyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (loading || loadingData) {
    return <div className="flex items-center justify-center h-screen bg-[#090b16]"><p className="text-slate-400">Loading users…</p></div>;
  }

  return (
    <div className="min-h-screen bg-[#090b16] text-slate-100">
      <main className="flex-1 md:ml-[220px] pt-16 md:pt-0">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="rounded-[32px] border border-slate-800 bg-slate-950/80 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-500">User Management</p>
                <h1 className="mt-3 text-3xl font-semibold text-white">Manage marketer accounts</h1>
                <p className="mt-2 text-sm text-slate-400">Control access, status, and user details.</p>
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
              >
                + Create Account
              </button>
            </div>

            <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm text-slate-300">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-400">
                      <th className="px-4 py-3 font-semibold">Name</th>
                      <th className="px-4 py-3 font-semibold">Email</th>
                      <th className="px-4 py-3 font-semibold">Role</th>
                      <th className="px-4 py-3 font-semibold">Created</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.filter(u => u.role === 'marketer').map((profile) => (
                      <tr key={profile.uid} className="border-b border-slate-800 hover:bg-slate-800/70">
                        <td className="px-4 py-4 text-white">{profile.full_name || 'Unknown'}</td>
                        <td className="px-4 py-4">{profile.email}</td>
                        <td className="px-4 py-4">{profile.role}</td>
                        <td className="px-4 py-4">{formatDate(profile.created_at)}</td>
                        <td className="px-4 py-4">
                          <button
                            onClick={() => handleToggleStatus(profile.uid, profile.disabled)}
                            disabled={updatingStatusUid === profile.uid}
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                              profile.disabled
                                ? 'bg-red-500/15 text-red-300 hover:bg-red-500/25'
                                : 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                            } ${updatingStatusUid === profile.uid ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            {updatingStatusUid === profile.uid ? 'Updating...' : (profile.disabled ? 'Suspended' : 'Active')}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {users.filter(u => u.role === 'marketer').length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-400">
                          No marketer accounts found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="rounded-[28px] border border-slate-700 bg-slate-900 p-8 w-full max-w-md">
            <h2 className="text-2xl font-semibold text-white mb-6">Create Marketer Account</h2>
            
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                  placeholder="Enter email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                  placeholder="Enter password"
                />
              </div>

              {error && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setFormData({ fullName: '', email: '', password: '' });
                    setError(null);
                  }}
                  className="flex-1 rounded-lg border border-slate-700 px-4 py-2 text-white font-medium transition hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 rounded-lg bg-sky-600 px-4 py-2 text-white font-medium transition hover:bg-sky-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCredentialsModal && createdCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="rounded-[28px] border border-slate-700 bg-slate-900 p-8 w-full max-w-md">
            <h2 className="text-2xl font-semibold text-white mb-2">Account Created Successfully!</h2>
            <p className="text-sm text-slate-400 mb-6">
              Share these credentials with the marketer.
            </p>

            <div className="rounded-lg bg-slate-800 p-6 mb-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-xs text-slate-400 mb-1">Name</p>
                  <p className="text-white font-mono text-sm">{createdCredentials.fullName}</p>
                </div>
                <button
                  onClick={() => handleCopyToClipboard(createdCredentials.fullName, 'name')}
                  className={`ml-2 px-2 py-1 text-xs rounded transition ${
                    copiedField === 'name'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {copiedField === 'name' ? '✓' : 'Copy'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-xs text-slate-400 mb-1">Email</p>
                  <p className="text-white font-mono text-sm break-all">{createdCredentials.email}</p>
                </div>
                <button
                  onClick={() => handleCopyToClipboard(createdCredentials.email, 'email')}
                  className={`ml-2 px-2 py-1 text-xs rounded transition ${
                    copiedField === 'email'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {copiedField === 'email' ? '✓' : 'Copy'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-xs text-slate-400 mb-1">Password</p>
                  <p className="text-white font-mono text-sm break-all">{createdCredentials.password}</p>
                </div>
                <button
                  onClick={() => handleCopyToClipboard(createdCredentials.password, 'password')}
                  className={`ml-2 px-2 py-1 text-xs rounded transition ${
                    copiedField === 'password'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {copiedField === 'password' ? '✓' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  const credentialsText = `Name: ${createdCredentials.fullName}\nEmail: ${createdCredentials.email}\nPassword: ${createdCredentials.password}`;
                  handleCopyToClipboard(credentialsText, 'all');
                }}
                className={`flex-1 rounded-lg px-4 py-2 text-white font-medium transition ${
                  copiedField === 'all'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-sky-600 hover:bg-sky-700'
                }`}
              >
                {copiedField === 'all' ? '✓ Copied All' : 'Copy All'}
              </button>
              <button
                onClick={async () => {
                  setShowCredentialsModal(false);
                  setCreatedCredentials(null);
                  // Sign out the newly created marketer to restore admin to login
                  await firebaseSignOut(auth);
                  router.replace('/login');
                }}
                className="flex-1 rounded-lg border border-slate-600 px-4 py-2 text-white font-medium transition hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
