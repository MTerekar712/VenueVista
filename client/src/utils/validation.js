export function validateEnquiryForm(data) {
  const errors = {};

  if (!data.name || data.name.trim().length < 2) {
    errors.name = 'Full name is required (at least 2 characters).';
  }

  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'A valid email address is required.';
  }

  if (!data.phone || !/^[+]?[\d\s()-]{7,15}$/.test(data.phone)) {
    errors.phone = 'A valid phone number is required.';
  }

  if (!data.venue || data.venue.trim().length === 0) {
    errors.venue = 'Please select or specify a venue.';
  }

  if (!data.eventType || data.eventType.trim().length === 0) {
    errors.eventType = 'Please select an event type.';
  }

  if (!data.eventDate) {
    errors.eventDate = 'Please select an event date.';
  } else {
    const selected = new Date(data.eventDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selected < today) {
      errors.eventDate = 'Event date cannot be in the past.';
    }
  }

  if (!data.guestCount || Number(data.guestCount) <= 0) {
    errors.guestCount = 'Guest count must be a positive number.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatPrice(num) {
  if (num === null || num === undefined) return '₹0';
  return '₹' + Number(num).toLocaleString('en-IN');
}

export function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
