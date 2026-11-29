import React from 'react';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import EnquiryForm from '../components/EnquiryForm';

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
  return (
    <div className="pt-24 md:pt-28 pb-20 section-padding bg-ivory min-h-screen">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-2">
            Enquiries &amp; Support
          </span>
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-dark mb-4">
            Get in Touch
          </h1>
          <p className="text-muted text-base md:text-lg">
            Have a specific venue in mind or need assistance planning your upcoming celebration?
            Send us an enquiry below.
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

        {/* Enquiry Form */}
        <div className="max-w-4xl mx-auto">
          <EnquiryForm />
        </div>
      </div>
    </div>
  );
}
