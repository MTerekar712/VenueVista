import React, { useState } from 'react';
import { Sparkles, Calendar, Users, Wallet, MapPin, Building2, ChevronDown, AlertCircle } from 'lucide-react';
import { REGION_GROUPS, detectUnsupportedLocationInText, isSupportedLocation } from '../../data/mumbaiRegions';

const EVENT_TYPES = [
  { value: 'wedding', label: 'Wedding' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'corporate', label: 'Corporate Event' },
  { value: 'birthday', label: 'Birthday Party' },
  { value: 'conference', label: 'Conference' },
  { value: 'celebration', label: 'Private Celebration' },
  { value: 'other', label: 'Other' },
];

const VENUE_TYPES = [
  { value: '', label: 'Any Venue Type' },
  { value: 'banquet_hall', label: 'Banquet Hall' },
  { value: 'outdoor', label: 'Outdoor / Garden' },
  { value: 'rooftop', label: 'Rooftop' },
  { value: 'farmhouse', label: 'Farmhouse' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'resort', label: 'Resort' },
  { value: 'other', label: 'Other' },
];

const AMENITIES = [
  'Parking', 'Catering', 'Decoration', 'AC', 'Outdoor Space', 'DJ', 'Wi-Fi', 'Bridal Room',
  'Swimming Pool', 'Lawn', 'Stage', 'Dance Floor',
];

export default function EventInputForm({ onSubmit, loading }) {
  const [structuredFields, setStructuredFields] = useState({
    eventType: '',
    location: '',
    eventDate: '',
    guestCount: '',
    budget: '',
    venueType: '',
    amenities: [],
  });
  const [userInput, setUserInput] = useState('');
  const [locationError, setLocationError] = useState('');

  const handleField = (field, value) => {
    if (field === 'location') setLocationError('');
    setStructuredFields(prev => ({ ...prev, [field]: value }));
  };

  const toggleAmenity = (amenity) => {
    setStructuredFields(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userInput.trim() && !structuredFields.eventType) {
      return;
    }
    const unsupportedInPrompt = detectUnsupportedLocationInText(userInput);
    if (unsupportedInPrompt && !isSupportedLocation(userInput) && !structuredFields.location) {
      setLocationError(
        `"${unsupportedInPrompt}" is outside our current service area. VenueVista AI Planner currently supports Mumbai, Navi Mumbai, and Thane only.`
      );
      return;
    }
    setLocationError('');
    onSubmit({ userInput, structuredFields });
  };

  const SelectField = ({ icon: Icon, label, field, options }) => (
    <div>
      <label className="block text-sm font-medium text-dark mb-1.5">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
        <select
          value={structuredFields[field]}
          onChange={e => handleField(field, e.target.value)}
          className="w-full pl-9 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm text-dark bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        >
          {options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Structured fields grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          icon={Sparkles}
          label="Event Type"
          field="eventType"
          options={[{ value: '', label: 'Select Event Type' }, ...EVENT_TYPES]}
        />
        <div>
          <label className="block text-sm font-medium text-dark mb-1.5">Location (Mumbai Region)</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <select
              value={structuredFields.location}
              onChange={e => handleField('location', e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm text-dark bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary min-h-[44px]"
            >
              <option value="">All Supported Regions (Mumbai, Navi Mumbai &amp; Thane)</option>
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
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
          </div>
          <p className="text-[11px] text-muted mt-1">Available in Mumbai, Navi Mumbai &amp; Thane only.</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-dark mb-1.5">Event Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <input
              type="date"
              value={structuredFields.eventDate}
              onChange={e => handleField('eventDate', e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm text-dark focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-dark mb-1.5">Guest Count</label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <input
              type="number"
              value={structuredFields.guestCount}
              onChange={e => handleField('guestCount', e.target.value)}
              placeholder="e.g. 200"
              min="1"
              max="5000"
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm text-dark focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-dark mb-1.5">Total Budget (₹)</label>
          <div className="relative">
            <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <input
              type="number"
              value={structuredFields.budget}
              onChange={e => handleField('budget', e.target.value)}
              placeholder="e.g. 500000"
              min="1"
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm text-dark focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
        </div>
        <SelectField
          icon={Building2}
          label="Preferred Venue Type"
          field="venueType"
          options={VENUE_TYPES}
        />
      </div>

      {/* Amenities */}
      <div>
        <label className="block text-sm font-medium text-dark mb-2">Preferred Amenities</label>
        <div className="flex flex-wrap gap-2">
          {AMENITIES.map(amenity => (
            <button
              key={amenity}
              type="button"
              onClick={() => toggleAmenity(amenity)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 ${
                structuredFields.amenities.includes(amenity)
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-dark border-gray-200 hover:border-primary hover:text-primary'
              }`}
            >
              {amenity}
            </button>
          ))}
        </div>
      </div>

      {/* Free text */}
      <div>
        <label className="block text-sm font-medium text-dark mb-1.5">
          Describe your event <span className="text-muted font-normal">(optional — the more detail, the better)</span>
        </label>
        <textarea
          value={userInput}
          onChange={e => {
            setUserInput(e.target.value);
            if (locationError) setLocationError('');
          }}
          rows={4}
          placeholder={`e.g. "I'm planning a wedding in Navi Mumbai for 250 guests. My budget is ₹5 lakh. I want an outdoor venue with parking, catering, and decoration. The wedding will be in February."`}
          className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm text-dark placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
        />
      </div>

      {locationError && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>{locationError}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || (!userInput.trim() && !structuredFields.eventType)}
        className="w-full btn-primary flex items-center justify-center gap-2 py-4 text-base disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <Sparkles className="w-5 h-5" />
        {loading ? 'Planning your event…' : 'Plan My Event with AI'}
      </button>
    </form>
  );
}
