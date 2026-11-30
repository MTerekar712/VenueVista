export const REGION_GROUPS = [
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

export const ALL_SUPPORTED_AREAS = REGION_GROUPS.flatMap((g) => g.areas);

const UNSUPPORTED_CITY_PATTERNS = [
  'new delhi', 'delhi', 'gurgaon', 'gurugram', 'noida', 'faridabad', 'ghaziabad',
  'bangalore', 'bengaluru', 'pune', 'hyderabad', 'chennai', 'kolkata', 'jaipur',
  'udaipur', 'jodhpur', 'goa', 'ahmedabad', 'surat', 'vadodara', 'chandigarh',
  'kochi', 'cochin', 'trivandrum', 'lucknow', 'indore', 'bhopal', 'nagpur',
  'nashik', 'aurangabad', 'agra', 'varanasi', 'shimla', 'manali', 'rishikesh',
  'dehradun', 'mussoorie', 'ooty', 'mysore', 'mysuru', 'coimbatore', 'madurai',
  'patna', 'ranchi', 'bhubaneswar', 'guwahati', 'amritsar', 'ludhiana',
  'alibaug', 'lonavala', 'karjat', 'mahabaleshwar', 'lavasa', 'igatpuri',
];

export function isSupportedLocation(locationStr) {
  if (!locationStr || typeof locationStr !== 'string') return false;
  const cleaned = locationStr.trim().toLowerCase();
  if (!cleaned) return false;
  return ALL_SUPPORTED_AREAS.some((area) => {
    const escaped = area.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|\\b)${escaped}(\\b|$)`, 'i').test(cleaned);
  });
}

export function detectUnsupportedLocationInText(text) {
  if (!text || typeof text !== 'string') return null;
  const lower = text.toLowerCase();
  for (const city of UNSUPPORTED_CITY_PATTERNS) {
    const escaped = city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(lower)) {
      return city.replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }
  return null;
}
