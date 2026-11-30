import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, MessageSquare, Building2, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import EnquiryForm from '../components/EnquiryForm';
import { submitCustomerQuery } from '../services/adminService';

const contactDetails = [
  {
    icon: MapPin,
    title: 'Demo Office',
    value: 'Bandra West, Mumbai, Maharashtra 400050',
  },
  {
    icon: Mail,
    title: 'Email (Demo)',
    value: 'demo@venuevista.example',
  },
  {
    icon: Phone,
    title: 'Phone (Demo)',
    value: '+91 98XXX XXXXX',
  },
  {
    icon: Clock,
    title: 'Support Hours',
    value: 'Mon – Sat, 10:00 AM – 7:00 PM IST',
  },
];

export default function Contact() {
  const [activeForm, setActiveForm] = useState('enquiry');
  const [queryForm, setQueryForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submittingQuery, setSubmittingQuery] = useState(false);
  const [querySent, setQuerySent] = useState(false);

  const handleQuerySubmit = async (e) => {
    e.preventDefault();
    if (!queryForm.name.trim() || !queryForm.email.trim() || !queryForm.subject.trim() || queryForm.message.trim().length < 5) {
      toast.error('Please fill in your name, valid email, subject, and message (at least 5 characters).');
      return;
    }
    setSubmittingQuery(true);
    setQuerySent(false);
    try {
      const res = await submitCustomerQuery({
        name: queryForm.name.trim(),
        email: queryForm.email.trim(),
        phone: queryForm.phone.trim(),
        subject: queryForm.subject.trim(),
        message: queryForm.message.trim(),
      });
      toast.success(res.message || 'Message sent successfully!');
      setQuerySent(true);
      setQueryForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmittingQuery(false);
    }
  };

  return (
    <div className="pt-24 md:pt-28 pb-20 section-padding bg-ivory min-h-screen">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-2">
            Enquiries &amp; Support
          </span>
          <h1 className="heading-page font-bold text-dark mb-4">
            Get in Touch
          </h1>
          <p className="text-muted text-base md:text-lg">
            Have a specific venue in mind or need assistance planning your upcoming celebration?
            Send us a booking enquiry or general message below.
          </p>
        </div>

        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          {contactDetails.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col items-start gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-sage text-primary flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    {item.title}
                  </p>
                  <p className="text-sm font-medium text-dark">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Form Mode Switcher */}
        <div className="max-w-4xl mx-auto mb-6 flex justify-center">
          <div className="inline-flex rounded-xl bg-white p-1.5 border border-gray-200 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveForm('enquiry')}
              className={`inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-lg text-sm font-medium transition-all min-h-[42px] ${
                activeForm === 'enquiry'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-muted hover:text-dark'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Venue Booking Enquiry
            </button>
            <button
              type="button"
              onClick={() => setActiveForm('query')}
              className={`inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-lg text-sm font-medium transition-all min-h-[42px] ${
                activeForm === 'query'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-muted hover:text-dark'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              General Query / Support
            </button>
          </div>
        </div>

        {/* Active Form */}
        <div className="max-w-4xl mx-auto">
          {activeForm === 'enquiry' ? (
            <EnquiryForm />
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 md:p-10">
              <div className="mb-6">
                <h2 className="font-display text-2xl font-bold text-dark mb-1">
                  Send a General Message
                </h2>
                <p className="text-sm text-muted">
                  Questions about VenueVista, partnerships, or custom event assistance? Write to our team.
                </p>
              </div>

              {querySent && (
                <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3 text-emerald-800 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Thank you! Your message has been received and our team will respond soon.</span>
                </div>
              )}

              <form onSubmit={handleQuerySubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={queryForm.name}
                      onChange={(e) => setQueryForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your name"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={queryForm.email}
                      onChange={(e) => setQueryForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={queryForm.phone}
                      onChange={(e) => setQueryForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      value={queryForm.subject}
                      onChange={(e) => setQueryForm((p) => ({ ...p, subject: e.target.value }))}
                      placeholder="How can we help?"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={queryForm.message}
                    onChange={(e) => setQueryForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Write your message or question in detail..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingQuery}
                  className="btn-primary w-full sm:w-auto min-h-[48px] px-8 inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submittingQuery ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
