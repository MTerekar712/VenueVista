import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Shield,
  Heart,
  Calendar,
  Sparkles,
  LogOut,
  Trash2,
  MapPin,
  ArrowRight,
  CheckCircle,
  Lock,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { fetchMyEnquiries } from '../services/authService';
import { formatPrice, formatDate } from '../utils/validation';
import GoogleAuthButton from '../components/auth/GoogleAuthButton';
import { getVenueCoverImage, handleVenueImageError } from '../utils/venueImages';

const TABS = [
  { id: 'overview', label: 'Profile & Security', icon: User },
  { id: 'saved', label: 'Saved Venues', icon: Heart },
  { id: 'enquiries', label: 'My Enquiries', icon: Calendar },
  { id: 'plans', label: 'Saved AI Plans', icon: Sparkles },
];

export default function Profile() {
  const {
    user,
    logout,
    updateProfile,
    linkGoogle,
    setPassword,
    toggleSavedVenue,
    deleteAiPlan,
  } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [enquiries, setEnquiries] = useState([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'enquiries') {
      setLoadingEnquiries(true);
      fetchMyEnquiries()
        .then((res) => {
          if (res?.success) setEnquiries(res.data || []);
        })
        .catch(() => {
          toast.error('Could not load enquiry history.');
        })
        .finally(() => setLoadingEnquiries(false));
    }
  }, [activeTab]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setSavingPassword(true);
    try {
      await setPassword(newPassword);
      setNewPassword('');
      toast.success('Password added to your account.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLinkGoogle = useCallback(
    async (credential) => {
      try {
        await linkGoogle(credential);
        toast.success('Google account linked successfully!');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not link Google account.');
      }
    },
    [linkGoogle]
  );

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out.');
    navigate('/');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const hasGoogle = user?.authProviders?.includes('google');
  const hasLocal = user?.hasPassword;

  return (
    <div className="min-h-screen bg-ivory pt-24 pb-20 section-padding">
      <div className="container-custom space-y-8">
        {/* Header card */}
        <div className="bg-primary-dark text-white rounded-3xl p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-gold/60"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gold/20 border-2 border-gold/50 flex items-center justify-center font-display text-2xl font-bold text-gold">
                {initials}
              </div>
            )}
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold">{user?.name}</h1>
              <p className="text-white/75 text-sm">{user?.email}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {hasGoogle && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-white/15 text-white">
                    <CheckCircle className="w-3 h-3 text-gold" /> Google Connected
                  </span>
                )}
                {hasLocal && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-white/15 text-white">
                    <Lock className="w-3 h-3 text-gold" /> Email & Password
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        {/* Navigation tabs */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex border-b border-gray-100 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'text-primary border-b-2 border-primary bg-primary/5'
                      : 'text-muted hover:text-dark hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'saved' && (
                    <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-bold">
                      {user?.savedVenues?.length || 0}
                    </span>
                  )}
                  {tab.id === 'plans' && (
                    <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-bold">
                      {user?.savedAiPlans?.length || 0}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-6 md:p-8">
            {/* Overview & Security */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <form onSubmit={handleProfileSave} className="space-y-4">
                  <h2 className="font-display text-xl font-bold text-dark mb-2">Personal Details</h2>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-1.5">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full min-h-[44px] pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="w-full min-h-[44px] pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 text-muted cursor-not-allowed"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-1.5">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full min-h-[44px] pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="btn-primary min-h-[44px] py-2.5 px-6 text-sm disabled:opacity-60"
                  >
                    {savingProfile ? 'Saving…' : 'Save Changes'}
                  </button>
                </form>

                {/* Account Linking & Password */}
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-5 h-5 text-primary" />
                      <h2 className="font-display text-xl font-bold text-dark">Sign-In Methods</h2>
                    </div>
                    <p className="text-sm text-muted mb-4">
                      Manage how you authenticate with VenueVista.
                    </p>

                    {!hasGoogle ? (
                      <div className="p-4 rounded-2xl border border-gray-200 bg-ivory/60 space-y-3">
                        <p className="text-sm font-medium text-dark">
                          Link your Google account ({user?.email}) for one-click sign-in:
                        </p>
                        <GoogleAuthButton
                          onCredential={handleLinkGoogle}
                          onError={(m) => toast.error(m)}
                          label="Link Google Account"
                        />
                      </div>
                    ) : (
                      <div className="p-4 rounded-2xl border border-green-200 bg-green-50 flex items-center gap-2.5 text-sm text-green-800">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                        <span>Google Sign-In is connected to this account.</span>
                      </div>
                    )}
                  </div>

                  {!hasLocal && (
                    <form onSubmit={handleSetPassword} className="p-4 rounded-2xl border border-gray-200 space-y-3">
                      <p className="text-sm font-medium text-dark">
                        Add a password to also sign in with email & password:
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="New password (min 6 chars)"
                          className="flex-grow min-h-[44px] px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                        <button
                          type="submit"
                          disabled={savingPassword}
                          className="btn-primary min-h-[44px] py-2 px-4 text-sm shrink-0 disabled:opacity-60"
                        >
                          {savingPassword ? 'Saving…' : 'Set Password'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* Saved Venues */}
            {activeTab === 'saved' && (
              <div>
                {!user?.savedVenues?.length ? (
                  <div className="text-center py-12">
                    <Heart className="w-10 h-10 text-muted mx-auto mb-3" />
                    <h3 className="font-display text-xl font-bold text-dark mb-1">No saved venues yet</h3>
                    <p className="text-sm text-muted mb-5">
                      Explore venues and save your favourites to compare them later.
                    </p>
                    <Link to="/explore" className="btn-primary text-sm py-2.5 px-5 inline-flex items-center gap-2">
                      Explore Venues <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {user.savedVenues.map((v) => (
                      <div key={v._id} className="border border-gray-100 rounded-2xl overflow-hidden bg-white shadow-sm flex flex-col">
                        <img
                          src={getVenueCoverImage(v)}
                          alt={v.name}
                          className="h-44 w-full object-cover"
                          onError={e => handleVenueImageError(e, v.venueType)}
                        />
                        <div className="p-4 flex flex-col flex-grow">
                          <h3 className="font-display font-bold text-dark text-lg mb-1">{v.name}</h3>
                          <p className="text-xs text-muted flex items-center gap-1 mb-3">
                            <MapPin className="w-3.5 h-3.5" /> {v.location || v.city}
                          </p>
                          <p className="text-sm font-semibold text-primary mb-4">
                            From {formatPrice(v.startingPrice)}
                          </p>
                          <div className="mt-auto flex gap-2">
                            <Link
                              to={`/venues/${v._id}`}
                              className="flex-1 btn-primary py-2 text-xs text-center"
                            >
                              View Venue
                            </Link>
                            <button
                              onClick={() => toggleSavedVenue(v._id)}
                              className="p-2 border border-gray-200 rounded-lg text-muted hover:text-red-500 hover:border-red-200"
                              title="Remove from saved"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Enquiries */}
            {activeTab === 'enquiries' && (
              <div>
                {loadingEnquiries ? (
                  <p className="text-sm text-muted py-8 text-center">Loading enquiry history…</p>
                ) : enquiries.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="w-10 h-10 text-muted mx-auto mb-3" />
                    <h3 className="font-display text-xl font-bold text-dark mb-1">No enquiries yet</h3>
                    <p className="text-sm text-muted mb-5">
                      Submit a booking enquiry on any venue page to track it here.
                    </p>
                    <Link to="/explore" className="btn-primary text-sm py-2.5 px-5 inline-flex items-center gap-2">
                      Browse Venues <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {enquiries.map((enq) => (
                      <div key={enq._id} className="border border-gray-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-display font-bold text-dark text-lg">
                              {enq.venueName || enq.venueId?.name || 'Venue Enquiry'}
                            </h3>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-sage text-primary">
                              {enq.status}
                            </span>
                          </div>
                          <p className="text-sm text-muted">
                            {enq.eventType} • {enq.guestCount} guests • Event Date: {formatDate(enq.eventDate)}
                          </p>
                          {enq.message && <p className="text-xs text-dark/70 mt-1.5 italic">&ldquo;{enq.message}&rdquo;</p>}
                        </div>
                        {enq.venueId?._id && (
                          <Link
                            to={`/venues/${enq.venueId._id}`}
                            className="text-sm font-medium text-primary hover:text-gold flex items-center gap-1 shrink-0"
                          >
                            View Venue <ArrowRight className="w-4 h-4" />
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Saved AI Plans */}
            {activeTab === 'plans' && (
              <div>
                {!user?.savedAiPlans?.length ? (
                  <div className="text-center py-12">
                    <Sparkles className="w-10 h-10 text-muted mx-auto mb-3" />
                    <h3 className="font-display text-xl font-bold text-dark mb-1">No saved AI plans yet</h3>
                    <p className="text-sm text-muted mb-5">
                      Generate a personalized event plan with VenueVista AI and save it to your profile.
                    </p>
                    <Link to="/ai-planner" className="btn-primary text-sm py-2.5 px-5 inline-flex items-center gap-2">
                      Open AI Event Planner <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {user.savedAiPlans.map((plan) => (
                      <div key={plan._id} className="border border-gray-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h3 className="font-display font-bold text-dark text-lg">{plan.title}</h3>
                          <p className="text-sm text-muted mt-1">
                            {plan.requirements?.guestCount ? `${plan.requirements.guestCount} guests • ` : ''}
                            {plan.requirements?.budget ? `Budget ${formatPrice(plan.requirements.budget)} • ` : ''}
                            {plan.recommendedVenues?.length || 0} matched venues • {plan.checklist?.length || 0} tasks
                          </p>
                        </div>
                        <button
                          onClick={async () => {
                            await deleteAiPlan(plan._id);
                            toast.success('Saved plan removed.');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:underline self-start sm:self-center"
                        >
                          <Trash2 className="w-4 h-4" /> Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
