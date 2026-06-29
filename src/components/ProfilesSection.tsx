'use client';

import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { createProfile, fetchAllProfiles, type Profile } from '@/lib/profiles';
import { Timestamp } from 'firebase/firestore';
import {
  Building,
  Plus,
  Search,
  X,
  User,
  MapPin,
  Calendar,
  Info,
  Building2,
  Phone,
  Mail,
  UserCheck,
  ClipboardList
} from 'lucide-react';

export default function ProfilesSection() {
  const { user, isAdmin } = useAuth();
  const isMarketer = user?.role === 'marketer';

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'institute' | 'hospital'>('all');

  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  // Form States
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const [profileType, setProfileType] = useState<'institute' | 'hospital'>('institute');
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  
  // Dynamic fields
  const [instituteFields, setInstituteFields] = useState({
    finalYearStudents: '',
    headOfInstitute: '',
    headContact: '',
    spocName: '',
    spocContact: '',
    spocEmail: '',
    notes: '',
  });

  const [hospitalFields, setHospitalFields] = useState({
    beds: '',
    employees: '',
    headOfHospital: '',
    contact: '',
    headOfHR: '',
    hrContact: '',
    emailOfContact: '',
    notes: '',
  });

  const loadProfiles = async () => {
    try {
      setLoading(true);
      const data = await fetchAllProfiles();
      setProfiles(data);
    } catch (err) {
      console.error('Error loading profiles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfiles();
  }, []);

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!name.trim() || !location.trim()) {
      setErrorMessage('Name and Location are required fields.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    const details = profileType === 'institute' ? instituteFields : hospitalFields;

    try {
      await createProfile(
        profileType,
        name,
        location,
        details,
        user.uid,
        user.full_name || user.email || 'Marketer'
      );
      
      // Reset Form
      setName('');
      setLocation('');
      setInstituteFields({
        finalYearStudents: '',
        headOfInstitute: '',
        headContact: '',
        spocName: '',
        spocContact: '',
        spocEmail: '',
        notes: '',
      });
      setHospitalFields({
        beds: '',
        employees: '',
        headOfHospital: '',
        contact: '',
        headOfHR: '',
        hrContact: '',
        emailOfContact: '',
        notes: '',
      });
      
      setShowCreateModal(false);
      await loadProfiles();
    } catch (err) {
      console.error('Failed to create profile:', err);
      setErrorMessage('Failed to save profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Filtered profiles
  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.created_by_name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = typeFilter === 'all' || p.type === typeFilter;
      
      return matchesSearch && matchesType;
    });
  }, [profiles, searchTerm, typeFilter]);

  const formatDate = (ts: any) => {
    if (!ts) return '';
    if (ts instanceof Timestamp) {
      return ts.toDate().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
    return new Date(ts).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 text-slate-100 min-h-screen">
      
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-10">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Profiles Registry</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Institutes & Hospitals</h1>
          <p className="mt-2 text-sm text-slate-400">
            {isMarketer 
              ? 'Manage and create profiles for educational and healthcare institutions.' 
              : 'View registered profiles for educational and healthcare institutions.'
            }
          </p>
        </div>

        {isMarketer && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700"
          >
            <Plus className="w-5 h-5" />
            Create Profile
          </button>
        )}
      </div>

      {/* Stats Counter */}
      <div className="grid gap-6 sm:grid-cols-3 mb-8">
        <div className="rounded-[28px] border border-slate-800 bg-slate-900/50 p-6">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Total Profiles</p>
          <p className="mt-4 text-4xl font-semibold text-white">{profiles.length}</p>
        </div>
        <div className="rounded-[28px] border border-slate-800 bg-slate-900/50 p-6">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-emerald-400">Institutes</p>
          <p className="mt-4 text-4xl font-semibold text-emerald-400">
            {profiles.filter((p) => p.type === 'institute').length}
          </p>
        </div>
        <div className="rounded-[28px] border border-slate-800 bg-slate-900/50 p-6">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-rose-400">Hospitals</p>
          <p className="mt-4 text-4xl font-semibold text-rose-400">
            {profiles.filter((p) => p.type === 'hospital').length}
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 mb-8 shadow-md">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="Search by name, location, or marketer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl border border-slate-800 bg-slate-900/60 pl-10 pr-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            />
          </div>

          <div className="flex items-center gap-2 min-w-[200px]">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-200 outline-none cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="institute">Institutes</option>
              <option value="hospital">Hospitals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Profiles Grid */}
      {loading ? (
        <div className="flex justify-center py-20 text-slate-400">
          <p>Loading profiles registry...</p>
        </div>
      ) : filteredProfiles.length === 0 ? (
        <div className="rounded-[28px] border border-slate-800 bg-slate-950/40 p-20 text-center">
          <Building className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">No profiles found</p>
          <p className="text-slate-600 text-sm mt-1">Try resetting search filters or register a new profile.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProfiles.map((profile) => {
            const isInst = profile.type === 'institute';
            return (
              <div
                key={profile.id}
                onClick={() => setSelectedProfile(profile)}
                className="group relative cursor-pointer rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-md transition-all duration-300 hover:border-slate-700 hover:bg-slate-900/40"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                      isInst
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                    }`}
                  >
                    {isInst ? 'Institute' : 'Hospital'}
                  </span>
                  
                  <span className="text-xs text-slate-500">
                    {formatDate(profile.created_at)}
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-white group-hover:text-sky-400 transition truncate" title={profile.name}>
                  {profile.name}
                </h3>

                <div className="mt-4 space-y-2.5 text-sm text-slate-400">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="truncate">{profile.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="truncate">By: {profile.created_by_name}</span>
                  </div>
                </div>

                {/* Micro-interaction icon */}
                <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition duration-300">
                  <Info className="w-5 h-5 text-sky-400" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-[32px] border border-slate-800 bg-[#0c101f] p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setShowCreateModal(false);
                setErrorMessage(null);
              }}
              className="absolute right-6 top-6 rounded-xl border border-slate-800 bg-slate-950/50 p-2 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-bold text-white mb-6">Create New Profile</h2>

            {errorMessage && (
              <div className="mb-6 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleCreateProfile} className="space-y-6">
              {/* Type Switcher */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Profile Type</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setProfileType('institute')}
                    className={`rounded-2xl py-3 border text-sm font-semibold transition ${
                      profileType === 'institute'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-md'
                        : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    Institute Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileType('hospital')}
                    className={`rounded-2xl py-3 border text-sm font-semibold transition ${
                      profileType === 'hospital'
                        ? 'bg-rose-500/10 border-rose-500 text-rose-400 shadow-md'
                        : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    Hospital Profile
                  </button>
                </div>
              </div>

              {/* Common Fields */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-slate-300">Name *</span>
                  <input
                    type="text"
                    required
                    placeholder={profileType === 'institute' ? 'e.g. Kottayam Medical College' : 'e.g. Sunrise Hospital'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-300">Location *</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kottayam, Kerala"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                  />
                </label>
              </div>

              {/* Dynamic Fields Section */}
              <div className="border-t border-slate-800 pt-6">
                <h3 className="text-lg font-semibold text-white mb-4">Detailed Information</h3>
                
                {profileType === 'institute' ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">Final Year Students count</span>
                      <input
                        type="number"
                        placeholder="e.g. 250"
                        value={instituteFields.finalYearStudents}
                        onChange={(e) => setInstituteFields(p => ({ ...p, finalYearStudents: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">Head of Institute</span>
                      <input
                        type="text"
                        placeholder="e.g. Dr. Ramesh Kumar"
                        value={instituteFields.headOfInstitute}
                        onChange={(e) => setInstituteFields(p => ({ ...p, headOfInstitute: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">Head Contact No.</span>
                      <input
                        type="text"
                        placeholder="e.g. +91 98765 43210"
                        value={instituteFields.headContact}
                        onChange={(e) => setInstituteFields(p => ({ ...p, headContact: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">SPOC Name</span>
                      <input
                        type="text"
                        placeholder="e.g. Prof. Anoop J"
                        value={instituteFields.spocName}
                        onChange={(e) => setInstituteFields(p => ({ ...p, spocName: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">SPOC Contact No.</span>
                      <input
                        type="text"
                        placeholder="e.g. +91 94460 12345"
                        value={instituteFields.spocContact}
                        onChange={(e) => setInstituteFields(p => ({ ...p, spocContact: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">SPOC Email</span>
                      <input
                        type="email"
                        placeholder="e.g. anoop@institute.edu"
                        value={instituteFields.spocEmail}
                        onChange={(e) => setInstituteFields(p => ({ ...p, spocEmail: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block sm:col-span-2">
                      <span className="text-sm font-medium text-slate-300">Notes / Remarks</span>
                      <textarea
                        placeholder="General observations, interests, schedules..."
                        value={instituteFields.notes}
                        onChange={(e) => setInstituteFields(p => ({ ...p, notes: e.target.value }))}
                        rows={3}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">Beds count</span>
                      <input
                        type="number"
                        placeholder="e.g. 150"
                        value={hospitalFields.beds}
                        onChange={(e) => setHospitalFields(p => ({ ...p, beds: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">Employees count</span>
                      <input
                        type="number"
                        placeholder="e.g. 300"
                        value={hospitalFields.employees}
                        onChange={(e) => setHospitalFields(p => ({ ...p, employees: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">Head of Hospital</span>
                      <input
                        type="text"
                        placeholder="e.g. Dr. Mathew Philip"
                        value={hospitalFields.headOfHospital}
                        onChange={(e) => setHospitalFields(p => ({ ...p, headOfHospital: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">Hospital Contact No.</span>
                      <input
                        type="text"
                        placeholder="e.g. +91 481 2561234"
                        value={hospitalFields.contact}
                        onChange={(e) => setHospitalFields(p => ({ ...p, contact: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">Head of HR Name</span>
                      <input
                        type="text"
                        placeholder="e.g. Sarah Varghese"
                        value={hospitalFields.headOfHR}
                        onChange={(e) => setHospitalFields(p => ({ ...p, headOfHR: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">HR Contact No.</span>
                      <input
                        type="text"
                        placeholder="e.g. +91 99955 67890"
                        value={hospitalFields.hrContact}
                        onChange={(e) => setHospitalFields(p => ({ ...p, hrContact: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-slate-300">Contact Email</span>
                      <input
                        type="email"
                        placeholder="e.g. hr@sunrisehospital.in"
                        value={hospitalFields.emailOfContact}
                        onChange={(e) => setHospitalFields(p => ({ ...p, emailOfContact: e.target.value }))}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>

                    <label className="block sm:col-span-2">
                      <span className="text-sm font-medium text-slate-300">Notes / Remarks</span>
                      <textarea
                        placeholder="Hospital capabilities, requirements, follow-up agreements..."
                        value={hospitalFields.notes}
                        onChange={(e) => setHospitalFields(p => ({ ...p, notes: e.target.value }))}
                        rows={3}
                        className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-4 border-t border-slate-800 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setErrorMessage(null);
                  }}
                  className="rounded-xl border border-slate-800 bg-slate-950/50 px-5 py-3 text-sm font-semibold text-slate-400 hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details View Modal */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-[32px] border border-slate-800 bg-[#0c101f] p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedProfile(null)}
              className="absolute right-6 top-6 rounded-xl border border-slate-800 bg-slate-950/50 p-2 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header info */}
            <div className="mb-6">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border mb-3 ${
                  selectedProfile.type === 'institute'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                }`}
              >
                {selectedProfile.type === 'institute' ? 'Institute' : 'Hospital'}
              </span>
              <h2 className="text-2xl font-bold text-white leading-tight">{selectedProfile.name}</h2>
              <div className="flex items-center gap-2 text-sm text-slate-500 mt-2">
                <MapPin className="w-4 h-4" />
                <span>{selectedProfile.location}</span>
              </div>
            </div>

            {/* Metadata info */}
            <div className="bg-slate-950/40 rounded-2xl border border-slate-800/80 p-4 mb-6 grid gap-4 grid-cols-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-slate-500" />
                <div>
                  <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold">Registered By</p>
                  <p className="text-slate-300 font-medium">{selectedProfile.created_by_name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <div>
                  <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold">Registration Date</p>
                  <p className="text-slate-300 font-medium">{formatDate(selectedProfile.created_at)}</p>
                </div>
              </div>
            </div>

            {/* Dynamic Details Render */}
            <div className="space-y-4 border-t border-slate-800/60 pt-5">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-slate-500" />
                Profile Details
              </h3>
              
              <div className="grid gap-4 sm:grid-cols-2 text-sm">
                {selectedProfile.type === 'institute' ? (
                  <>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Final Year Students</p>
                      <p className="text-white font-medium mt-1">{selectedProfile.details.finalYearStudents || 'Not Specified'}</p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Head of Institute</p>
                      <p className="text-white font-medium mt-1">{selectedProfile.details.headOfInstitute || 'Not Specified'}</p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Head Contact</p>
                      <p className="text-white font-medium mt-1 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        {selectedProfile.details.headContact || 'Not Specified'}
                      </p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">SPOC Name</p>
                      <p className="text-white font-medium mt-1">{selectedProfile.details.spocName || 'Not Specified'}</p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">SPOC Contact</p>
                      <p className="text-white font-medium mt-1 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        {selectedProfile.details.spocContact || 'Not Specified'}
                      </p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">SPOC Email</p>
                      <p className="text-white font-medium mt-1 flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        {selectedProfile.details.spocEmail || 'Not Specified'}
                      </p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40 sm:col-span-2">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Notes & Remarks</p>
                      <p className="text-slate-300 whitespace-pre-line mt-1.5 leading-relaxed">
                        {selectedProfile.details.notes || 'No remarks recorded.'}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Number of Beds</p>
                      <p className="text-white font-medium mt-1">{selectedProfile.details.beds || 'Not Specified'}</p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Number of Employees</p>
                      <p className="text-white font-medium mt-1">{selectedProfile.details.employees || 'Not Specified'}</p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Head of Hospital</p>
                      <p className="text-white font-medium mt-1">{selectedProfile.details.headOfHospital || 'Not Specified'}</p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Contact No.</p>
                      <p className="text-white font-medium mt-1 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        {selectedProfile.details.contact || 'Not Specified'}
                      </p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Head of HR</p>
                      <p className="text-white font-medium mt-1">{selectedProfile.details.headOfHR || 'Not Specified'}</p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">HR Contact</p>
                      <p className="text-white font-medium mt-1 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        {selectedProfile.details.hrContact || 'Not Specified'}
                      </p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40 sm:col-span-2">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Contact Email</p>
                      <p className="text-white font-medium mt-1 flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        {selectedProfile.details.emailOfContact || 'Not Specified'}
                      </p>
                    </div>
                    <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/40 sm:col-span-2">
                      <p className="text-[11px] text-slate-500 uppercase font-semibold">Notes & Remarks</p>
                      <p className="text-slate-300 whitespace-pre-line mt-1.5 leading-relaxed">
                        {selectedProfile.details.notes || 'No remarks recorded.'}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
