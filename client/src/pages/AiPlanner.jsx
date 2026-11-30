import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, AlertCircle, ArrowUpDown, ChevronDown, Bookmark, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { planEvent, refinePlan } from '../services/aiService';
import { useAuth } from '../context/AuthContext';
import { REGION_GROUPS } from '../data/mumbaiRegions';
import { animateAiResults } from '../utils/gsapAnimations';
import EventInputForm from '../components/ai/EventInputForm';
import AiLoadingSteps from '../components/ai/AiLoadingSteps';
import RecommendedVenueCard from '../components/ai/RecommendedVenueCard';
import BudgetPlanner from '../components/ai/BudgetPlanner';
import EventChecklist from '../components/ai/EventChecklist';
import PlanRefinement from '../components/ai/PlanRefinement';

const TABS = [
  { id: 'venues', label: 'Recommended Venues' },
  { id: 'budget', label: 'Budget Plan' },
  { id: 'checklist', label: 'Event Checklist' },
];

const SORT_OPTIONS = [
  { value: 'score', label: 'Best Match' },
  { value: 'price_asc', label: 'Lowest Price' },
  { value: 'rating', label: 'Highest Rated' },
];

function sortVenues(venues, sortBy) {
  const copy = [...venues];
  if (sortBy === 'score') return copy.sort((a, b) => b.score - a.score);
  if (sortBy === 'price_asc') return copy.sort((a, b) => (a.venue.startingPrice || 0) - (b.venue.startingPrice || 0));
  if (sortBy === 'rating') return copy.sort((a, b) => (b.venue.rating || 0) - (a.venue.rating || 0));
  return copy;
}

export default function AiPlanner() {
  const { isAuthenticated, saveAiPlan } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [refineLoading, setRefineLoading] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [error, setError] = useState(null);
  const [locationBlocked, setLocationBlocked] = useState(null);
  const [planData, setPlanData] = useState(null);
  const [activeTab, setActiveTab] = useState('venues');
  const [sortBy, setSortBy] = useState('score');
  const resultsRef = useRef(null);

  useEffect(() => {
    if (!planData || loading || !resultsRef.current) return undefined;
    const ctx = animateAiResults(resultsRef.current);
    return () => {
      if (ctx) ctx.revert();
    };
  }, [planData, activeTab, loading]);

  const handlePlan = async (payload) => {
    setLoading(true);
    setError(null);
    setLocationBlocked(null);
    setPlanData(null);
    try {
      const response = await planEvent(payload);
      if (response.success) {
        setPlanData(response.data);
        setActiveTab('venues');
      } else {
        setError(response.message || 'Failed to generate plan.');
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === 'UNSUPPORTED_LOCATION') {
        setLocationBlocked({
          location: data.unsupportedLocation || payload.location || 'that location',
          message: data.message,
        });
      } else {
        const msg = data?.message || err.message || 'Something went wrong. Please try again.';
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRefine = async (message) => {
    if (!planData) return;
    setRefineLoading(true);
    setError(null);
    setLocationBlocked(null);
    try {
      const response = await refinePlan({
        existingRequirements: planData.requirements,
        userMessage: message,
      });
      if (response.success) {
        setPlanData(prev => ({
          ...prev,
          requirements: response.data.requirements,
          recommendedVenues: response.data.recommendedVenues,
          ...(response.data.budgetPlan ? { budgetPlan: response.data.budgetPlan } : {}),
        }));
        setActiveTab('venues');
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === 'UNSUPPORTED_LOCATION') {
        const msg = data.message || 'AI Event Planner currently supports Mumbai, Navi Mumbai, and Thane only.';
        setLocationBlocked({
          location: data.unsupportedLocation || 'that location',
          message: msg,
        });
        toast.warning(msg);
      } else {
        const msg = data?.message || 'Failed to refine plan. Please try again.';
        setError(msg);
        toast.error(msg);
      }
    } finally {
      setRefineLoading(false);
    }
  };

  const sortedVenues = planData ? sortVenues(planData.recommendedVenues || [], sortBy) : [];

  return (
    <div className="min-h-screen bg-ivory">
      {/* Hero */}
      <section className="bg-primary-dark text-white pt-28 pb-16 section-padding">
        <div className="container-custom">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-gold/20 text-gold px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Event Planner
            </div>
            <h1 className="heading-hero font-bold mb-4">
              Plan Your Perfect Event with AI
            </h1>
            <p className="text-white/70 text-lg leading-relaxed">
              Describe your event and our AI will find the best venues from our database,
              build a personalised budget, and create a step-by-step checklist — all in seconds.
            </p>
          </div>
        </div>
      </section>

      {/* Input form card */}
      <section className="section-padding py-10">
        <div className="container-custom">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="font-display text-xl font-bold text-dark">Tell us about your event</h2>
            </div>
            <EventInputForm onSubmit={handlePlan} loading={loading} />
          </div>
        </div>
      </section>

      {/* Loading state */}
      {loading && (
        <section className="section-padding py-6">
          <div className="container-custom">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm">
              <AiLoadingSteps />
            </div>
          </div>
        </section>
      )}

      {/* Unsupported location notice */}
      {locationBlocked && !loading && (
        <section className="section-padding py-6">
          <div className="container-custom">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 sm:p-6 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-900 text-sm">
                  Location outside supported region ({locationBlocked.location})
                </p>
                <p className="text-amber-800 text-sm mt-1">
                  {locationBlocked.message ||
                    'VenueVista AI currently plans events for Mumbai, Navi Mumbai, and Thane only. Please choose an area within these regions and try again.'}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Error state */}
      {error && !loading && (
        <section className="section-padding py-6">
          <div className="container-custom">
            <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-700 text-sm">Planning failed</p>
                <p className="text-red-600 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Results */}
      {planData && !loading && (
        <section ref={resultsRef} className="section-padding pb-20">
          <div className="container-custom space-y-8">

            {/* Summary banner */}
            {planData.requirements && (
              <div className="bg-primary/5 border border-primary/10 rounded-2xl p-5 flex flex-wrap gap-4 items-center">
                <Sparkles className="w-5 h-5 text-primary flex-shrink-0" />
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  {planData.requirements.eventType && (
                    <span className="text-dark"><span className="text-muted">Event:</span> <strong className="capitalize">{planData.requirements.eventType}</strong></span>
                  )}
                  <label className="inline-flex items-center gap-1.5 text-dark">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="text-muted">Location:</span>
                    <select
                      aria-label="Edit detected location"
                      value={planData.requirements.location || ''}
                      disabled={refineLoading}
                      onChange={(e) => handleRefine(`Change location to ${e.target.value || 'Mumbai, Navi Mumbai, or Thane'}`)}
                      className="px-2 py-1 rounded-lg border border-gray-200 bg-white text-dark text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary/40"
                    >
                      <option value="">All Mumbai Region</option>
                      {REGION_GROUPS.map((group) => (
                        <optgroup key={group.region} label={group.region}>
                          {group.areas.map((area) => (
                            <option key={area} value={area}>
                              {area === group.region ? `All ${group.region}` : area}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                  {planData.requirements.guestCount && (
                    <span className="text-dark"><span className="text-muted">Guests:</span> <strong>{planData.requirements.guestCount}</strong></span>
                  )}
                  {planData.requirements.budget && (
                    <span className="text-dark"><span className="text-muted">Budget:</span> <strong>₹{Number(planData.requirements.budget).toLocaleString('en-IN')}</strong></span>
                  )}
                </div>
                <div className="ml-auto flex items-center gap-3">
                  {!planData.hasGeminiKey && (
                    <span className="text-xs text-amber-600 bg-amber-50 border border-amber-100 px-2 py-1 rounded-lg">
                      ⚠️ AI unavailable — using smart matching
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={savingPlan}
                    onClick={async () => {
                      if (!isAuthenticated) {
                        toast.info('Please sign in to save your AI event plan.');
                        navigate('/login', { state: { from: { pathname: '/ai-planner' } } });
                        return;
                      }
                      setSavingPlan(true);
                      try {
                        await saveAiPlan(planData);
                        toast.success('Event plan saved to your profile!');
                      } catch {
                        toast.error('Could not save plan. Please try again.');
                      } finally {
                        setSavingPlan(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-dark transition-colors disabled:opacity-60"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {savingPlan ? 'Saving…' : 'Save Plan to Profile'}
                  </button>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="flex border-b border-gray-100 overflow-x-auto">
                {TABS.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 min-w-max px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'text-primary border-b-2 border-primary bg-primary/5'
                        : 'text-muted hover:text-dark hover:bg-gray-50'
                    }`}
                  >
                    {tab.label}
                    {tab.id === 'venues' && (
                      <span className="ml-2 bg-primary/10 text-primary text-xs font-bold px-2 py-0.5 rounded-full">
                        {(planData.recommendedVenues || []).length}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="p-6">
                {/* Venues tab */}
                {activeTab === 'venues' && (
                  <div>
                    {/* Sort control */}
                    {sortedVenues.length > 0 && (
                      <div className="flex items-center justify-between mb-6">
                        <p className="text-sm text-muted">{sortedVenues.length} venue{sortedVenues.length !== 1 ? 's' : ''} found</p>
                        <div className="flex items-center gap-2">
                          <ArrowUpDown className="w-4 h-4 text-muted" />
                          <div className="relative">
                            <select
                              value={sortBy}
                              onChange={e => setSortBy(e.target.value)}
                              className="pl-3 pr-7 py-1.5 border border-gray-200 rounded-lg text-sm text-dark appearance-none focus:outline-none focus:ring-1 focus:ring-primary/30"
                            >
                              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
                          </div>
                        </div>
                      </div>
                    )}

                    {sortedVenues.length === 0 ? (
                      <div className="text-center py-16">
                        <p className="text-4xl mb-3">🏛️</p>
                        <h3 className="font-display text-xl font-bold text-dark mb-2">No venues found</h3>
                        <p className="text-muted text-sm mb-4">Try relaxing your filters — reduce budget constraints or change location.</p>
                        <button
                          onClick={() => setPlanData(null)}
                          className="btn-primary text-sm py-2.5 px-5"
                        >
                          Try Again
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {sortedVenues.map((mv, idx) => (
                          <div key={mv.venue._id || idx} className="gsap-ai-item">
                            <RecommendedVenueCard matchedVenue={mv} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Budget tab */}
                {activeTab === 'budget' && (
                  planData.budgetPlan ? (
                    <BudgetPlanner
                      key={`${planData.budgetPlan.totalBudget}-${planData.requirements?.eventType}`}
                      budgetPlan={planData.budgetPlan}
                    />
                  ) : (
                    <div className="text-center py-16">
                      <p className="text-4xl mb-3">💰</p>
                      <p className="text-muted">No budget provided. Go back and enter your total budget to see the breakdown.</p>
                    </div>
                  )
                )}

                {/* Checklist tab */}
                {activeTab === 'checklist' && (
                  planData.checklist && planData.checklist.length > 0 ? (
                    <EventChecklist checklist={planData.checklist} />
                  ) : (
                    <div className="text-center py-16">
                      <p className="text-muted">No checklist available.</p>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Refinement */}
            <PlanRefinement onRefine={handleRefine} loading={refineLoading} />
          </div>
        </section>
      )}

      {/* How it works */}
      {!planData && !loading && (
        <section className="section-padding pb-20">
          <div className="container-custom">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-dark text-center mb-10">
              How AI Event Planner Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { step: '01', title: 'Describe Your Event', desc: 'Fill in the form or describe your event in natural language.', icon: '✍️' },
                { step: '02', title: 'AI Extracts Requirements', desc: 'Gemini AI understands your needs and finds matching criteria.', icon: '🧠' },
                { step: '03', title: 'Smart Venue Matching', desc: 'Real venues from our database are scored and ranked for you.', icon: '🏛️' },
                { step: '04', title: 'Full Plan Generated', desc: 'Get venues, budget breakdown, and a personalised checklist.', icon: '✅' },
              ].map(item => (
                <div key={item.step} className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <div className="text-xs font-bold text-gold mb-2">{item.step}</div>
                  <h3 className="font-display text-lg font-bold text-dark mb-2">{item.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
