const validateEnquiry = (data) => {
  const errors = [];

  if (!data.customerName || !data.customerName.trim()) {
    errors.push('Customer name is required');
  }

  if (!data.email || !data.email.trim()) {
    errors.push('Email is required');
  } else {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(data.email)) {
      errors.push('Please provide a valid email address');
    }
  }

  if (!data.phone || !data.phone.trim()) {
    errors.push('Phone number is required');
  } else {
    const phoneRegex = /^[+]?[\d\s()-]{7,15}$/;
    if (!phoneRegex.test(data.phone)) {
      errors.push('Please provide a valid phone number');
    }
  }

  if (!data.venueId) {
    errors.push('Venue ID is required');
  }

  if (!data.eventType || !data.eventType.trim()) {
    errors.push('Event type is required');
  }

  if (!data.eventDate) {
    errors.push('Event date is required');
  } else {
    const eventDate = new Date(data.eventDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (isNaN(eventDate.getTime())) {
      errors.push('Please provide a valid event date');
    } else if (eventDate < today) {
      errors.push('Event date cannot be in the past');
    }
  }

  if (data.guestCount === undefined || data.guestCount === null || data.guestCount === '') {
    errors.push('Guest count is required');
  } else if (Number(data.guestCount) < 1 || !Number.isFinite(Number(data.guestCount))) {
    errors.push('Guest count must be at least 1');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

module.exports = { validateEnquiry };
