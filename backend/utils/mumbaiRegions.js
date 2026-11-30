/**
 * mumbaiRegions.js
 * Canonical list and validation helpers for supported VenueVista AI Planner regions:
 * Mumbai, Navi Mumbai, and Thane.
 */

const REGION_GROUPS = [
  {
    region: 'Mumbai',
    areas: [
      'Mumbai',
      'Bandra',
      'Bandra West',
      'Bandra East',
      'Andheri',
      'Andheri West',
      'Andheri East',
      'Juhu',
      'Powai',
      'Goregaon',
      'Malad',
      'Borivali',
      'Kandivali',
      'Santacruz',
      'Vile Parle',
      'Colaba',
      'Worli',
      'Lower Parel',
      'Dadar',
      'Chembur',
      'Kurla',
      'BKC',
      'Fort',
      'Marine Drive',
      'Mulund',
      'Ghatkopar',
      'Bhandup',
      'Sion',
      'Matunga',
      'Byculla',
      'Nariman Point',
      'Churchgate',
      'Cuffe Parade',
      'Versova',
      'Lokhandwala',
      'Jogeshwari',
      'Dahisar',
    ],
  },
  {
    region: 'Navi Mumbai',
    areas: [
      'Navi Mumbai',
      'Vashi',
      'Nerul',
      'Belapur',
      'CBD Belapur',
      'Seawoods',
      'Kharghar',
      'Panvel',
      'Airoli',
      'Ghansoli',
      'Kopar Khairane',
      'Sanpada',
      'Juinagar',
      'Ulwe',
      'Taloja',
      'Kamothe',
      'Kalamboli',
      'Turbhe',
      'Mahape',
    ],
  },
  {
    region: 'Thane',
    areas: [
      'Thane',
      'Thane West',
      'Thane East',
      'Majiwada',
      'Ghodbunder Road',
      'Manpada',
      'Kasarvadavali',
      'Wagle Estate',
      'Kalwa',
      'Mumbra',
      'Dombivli',
      'Kalyan',
      'Ambernath',
      'Badlapur',
      'Pokhran Road',
      'Hiranandani Estate',
    ],
  },
];

const ALL_SUPPORTED_AREAS = REGION_GROUPS.flatMap((g) => g.areas);

const AREA_LOOKUP = new Map(
  ALL_SUPPORTED_AREAS.map((area) => [area.toLowerCase(), area])
);

const UNSUPPORTED_CITY_PATTERNS = [
  'new delhi', 'delhi', 'gurgaon', 'gurugram', 'noida', 'faridabad', 'ghaziabad',
  'bangalore', 'bengaluru', 'pune', 'hyderabad', 'chennai', 'kolkata', 'jaipur',
  'udaipur', 'jodhpur', 'goa', 'ahmedabad', 'surat', 'vadodara', 'chandigarh',
  'kochi', 'cochin', 'trivandrum', 'lucknow', 'indore', 'bhopal', 'nagpur',
  'nashik', 'aurangabad', 'agra', 'varanasi', 'shimla', 'manali', 'rishikesh',
  'dehradun', 'mussoorie', 'ooty', 'mysore', 'mysuru', 'coimbatore', 'madurai',
  'patna', 'ranchi', 'bhubaneswar', 'guwahati', 'amritsar', 'ludhiana',
  'alibaug', 'lonavala', 'karjat', 'mahabaleshwar', 'lavasa', 'igapuri', 'igatpuri',
];

function isSupportedLocation(locationStr) {
  if (!locationStr || typeof locationStr !== 'string') return false;
  const cleaned = locationStr.trim().toLowerCase();
  if (!cleaned) return false;
  if (AREA_LOOKUP.has(cleaned)) return true;

  // Check if any supported area appears as a distinct word/phrase inside the string
  return ALL_SUPPORTED_AREAS.some((area) => {
    const escaped = area.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|\\b)${escaped}(\\b|$)`, 'i');
    return regex.test(cleaned);
  });
}

function normalizeSupportedLocation(locationStr) {
  if (!locationStr || typeof locationStr !== 'string') return '';
  const cleaned = locationStr.trim().toLowerCase();
  if (AREA_LOOKUP.has(cleaned)) return AREA_LOOKUP.get(cleaned);

  // Longest match first so "Navi Mumbai" matches before "Mumbai" and "Thane West" before "Thane"
  const sorted = [...ALL_SUPPORTED_AREAS].sort((a, b) => b.length - a.length);
  for (const area of sorted) {
    const escaped = area.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|\\b)${escaped}(\\b|$)`, 'i');
    if (regex.test(cleaned)) return area;
  }
  return '';
}

function detectUnsupportedLocationInText(text) {
  if (!text || typeof text !== 'string') return null;
  const lower = text.toLowerCase();
  for (const city of UNSUPPORTED_CITY_PATTERNS) {
    const escaped = city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(lower)) {
      return city.replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }
  return null;
}

function getRegionForArea(area) {
  if (!area) return null;
  const lower = area.trim().toLowerCase();
  for (const group of REGION_GROUPS) {
    if (group.areas.some((a) => a.toLowerCase() === lower)) {
      return group.region;
    }
  }
  return null;
}

module.exports = {
  REGION_GROUPS,
  ALL_SUPPORTED_AREAS,
  isSupportedLocation,
  normalizeSupportedLocation,
  detectUnsupportedLocationInText,
  getRegionForArea,
};
