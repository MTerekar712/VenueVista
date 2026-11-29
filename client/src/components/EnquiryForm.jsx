import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Send, CheckCircle2, Loader2 } from 'lucide-react';
import { submitEnquiry } from '../services/enquiryService';
import { getVenues } from '../services/venueService';
import { validateEnquiryForm } from '../utils/validation';

const eventTypeOptions = [
  'Wedding',
  'Engagement',
  'Corporate Event',
  'Birthday Party',
  'Private Celebration',
  'Conference',
  'Reception',
  'Other',
];

const budgetOptions = [
  'Under ₹1,50,000',
  '₹1,50,000 - ₹3,00,000',
  '₹3,00,000 - ₹5,00,000',
  '₹5,00,000 - ₹10,00,000',
  'Above ₹10,00,000',
];

export default function EnquiryForm({ preselectedVenueId = '', preselectedVenueName = '' }) {
  const [venues, setVenues] = useState([]);
  const [loadingVenues, setLoadingVenues] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const initialFormState = {
    customerName: '',
    email: '',
    phone: '',
    venueId: preselectedVenueId || '',
    eventType: '',
    eventDate: '',
    guestCount: '',
    budget: '',
    message: '',
  };

  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (preselectedVenueId) {
      setFormData((prev) => ({ ...prev, venueId: preselectedVenueId }));
    }
  }, [preselectedVenueId]);

  useEffect(() => {
    if (!preselectedVenueId) {
      setLoadingVenues(true);
      getVenues()
        .then((res) => {
          if (res?.data) setVenues(res.data);
        })
        .catch(() => {
          // Silently handle; user can still see empty dropdown error if backend is down
        })
        .finally(() => setLoadingVenues(false));
    }
  }, [preselectedVenueId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(false);

    const { isValid, errors: validationErrors } = validateEnquiryForm({
      ...formData,
      name: formData.customerName,
      venue: formData.venueId,
    });

    if (!isValid) {
      // Map validation keys to our form field names
      const mappedErrors = {
        ...validationErrors,
        customerName: validationErrors.name,
        venueId: validationErrors.venue,
      };
      setErrors(mappedErrors);
      toast.error('Please fix the highlighted fields before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: formData.customerName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        venueId: formData.venueId,
        eventType: formData.eventType,
        eventDate: formData.eventDate,
        guestCount: Number(formData.guestCount),
        budget: formData.budget,
        message: formData.message.trim(),
      };

      const res = await submitEnquiry(payload);
      toast.success(res.message || 'Enquiry submitted successfully!');
      setSubmitted(true);
      setFormData({
        ...initialFormState,
        venueId: preselectedVenueId || '',
      });
      setErrors({});
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      const msg =
        Array.isArray(serverErrors) && serverErrors.length > 0
          ? serverErrors.join('. ')
          : err.response?.data?.message || 'Failed to submit enquiry. Please try again.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];

  if (submitted) {
    return (
      <div className="bg-white rounded-2xl p-8 md:p-10 shadow-sm border border-gray-100 text-center">
        <div className="w-16 h-16 bg-sage text-primary rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-display text-2xl font-bold text-dark mb-2">
          Enquiry Received
        </h3>
        <p className="text-muted max-w-md mx-auto mb-6">
          Thank you for your interest. Your enquiry has been saved, and in a live deployment
          the venue coordinator would reach out with availability and tailored pricing.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="btn-outline text-sm py-2.5 px-6"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm border border-gray-100 space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Full Name */}
        <div>
          <label htmlFor="customerName" className="block text-sm font-medium text-dark mb-1.5">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            id="customerName"
            name="customerName"
            type="text"
            value={formData.customerName}
            onChange={handleChange}
            placeholder="e.g., Aarav Sharma"
            className={`w-full px-4 py-3 rounded-lg border text-sm bg-ivory/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${
              errors.customerName ? 'border-red-400' : 'border-gray-200'
            }`}
          />
          {errors.customerName && (
            <p className="text-red-500 text-xs mt-1">{errors.customerName}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-dark mb-1.5">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g., aarav@example.com"
            className={`w-full px-4 py-3 rounded-lg border text-sm bg-ivory/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${
              errors.email ? 'border-red-400' : 'border-gray-200'
            }`}
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-dark mb-1.5">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            placeholder="e.g., +91 98765 43210"
            className={`w-full px-4 py-3 rounded-lg border text-sm bg-ivory/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${
              errors.phone ? 'border-red-400' : 'border-gray-200'
            }`}
          />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
        </div>

        {/* Venue Selection */}
        <div>
          <label htmlFor="venueId" className="block text-sm font-medium text-dark mb-1.5">
            Select Venue <span className="text-red-500">*</span>
          </label>
          {preselectedVenueId ? (
            <input
              type="text"
              value={preselectedVenueName || 'Selected Venue'}
              disabled
              className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm bg-sage/40 text-dark font-medium cursor-not-allowed"
            />
          ) : (
            <select
              id="venueId"
              name="venueId"
              value={formData.venueId}
              onChange={handleChange}
              disabled={loadingVenues}
              className={`w-full px-4 py-3 rounded-lg border text-sm bg-ivory/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${
                errors.venueId ? 'border-red-400' : 'border-gray-200'
              }`}
            >
              <option value="">
                {loadingVenues ? 'Loading venues...' : 'Choose a venue'}
              </option>
              {venues.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.name} — {v.location}
                </option>
              ))}
            </select>
          )}
          {errors.venueId && <p className="text-red-500 text-xs mt-1">{errors.venueId}</p>}
        </div>

        {/* Event Type */}
        <div>
          <label htmlFor="eventType" className="block text-sm font-medium text-dark mb-1.5">
            Event Type <span className="text-red-500">*</span>
          </label>
          <select
            id="eventType"
            name="eventType"
            value={formData.eventType}
            onChange={handleChange}
            className={`w-full px-4 py-3 rounded-lg border text-sm bg-ivory/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${
              errors.eventType ? 'border-red-400' : 'border-gray-200'
            }`}
          >
            <option value="">Select event type</option>
            {eventTypeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {errors.eventType && (
            <p className="text-red-500 text-xs mt-1">{errors.eventType}</p>
          )}
        </div>

        {/* Event Date */}
        <div>
          <label htmlFor="eventDate" className="block text-sm font-medium text-dark mb-1.5">
            Event Date <span className="text-red-500">*</span>
          </label>
          <input
            id="eventDate"
            name="eventDate"
            type="date"
            min={minDate}
            value={formData.eventDate}
            onChange={handleChange}
            className={`w-full px-4 py-3 rounded-lg border text-sm bg-ivory/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${
              errors.eventDate ? 'border-red-400' : 'border-gray-200'
            }`}
          />
          {errors.eventDate && (
            <p className="text-red-500 text-xs mt-1">{errors.eventDate}</p>
          )}
        </div>

        {/* Guest Count */}
        <div>
          <label htmlFor="guestCount" className="block text-sm font-medium text-dark mb-1.5">
            Estimated Guests <span className="text-red-500">*</span>
          </label>
          <input
            id="guestCount"
            name="guestCount"
            type="number"
            min="1"
            value={formData.guestCount}
            onChange={handleChange}
            placeholder="e.g., 250"
            className={`w-full px-4 py-3 rounded-lg border text-sm bg-ivory/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${
              errors.guestCount ? 'border-red-400' : 'border-gray-200'
            }`}
          />
          {errors.guestCount && (
            <p className="text-red-500 text-xs mt-1">{errors.guestCount}</p>
          )}
        </div>

        {/* Estimated Budget */}
        <div>
          <label htmlFor="budget" className="block text-sm font-medium text-dark mb-1.5">
            Estimated Budget (Optional)
          </label>
          <select
            id="budget"
            name="budget"
            value={formData.budget}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm bg-ivory/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          >
            <option value="">Select budget range</option>
            {budgetOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Message */}
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-dark mb-1.5">
          Additional Details / Requirements
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          value={formData.message}
          onChange={handleChange}
          placeholder="Tell us about your event vision, preferred timings, catering preferences, or any questions..."
          className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm bg-ivory/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <p className="text-xs text-muted">
          Demo enquiry form &mdash; submissions are stored in MongoDB without obligation.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary inline-flex items-center justify-center gap-2 px-8 py-3.5 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Submit Enquiry
            </>
          )}
        </button>
      </div>
    </form>
  );
}
