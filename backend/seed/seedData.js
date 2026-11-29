const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Venue = require('../models/Venue');
const connectDB = require('../config/db');

const venues = [
  {
    name: 'The Grand Monarch',
    slug: 'the-grand-monarch',
    location: 'Bandra West',
    city: 'Mumbai',
    description:
      'A luxury banquet hall featuring exquisite crystal chandeliers, pristine marble floors, and opulent interiors that create an unforgettable ambiance. The Grand Monarch is the premier destination for grand celebrations in the heart of Bandra West, offering world-class hospitality and bespoke event planning services.',
    images: [
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800',
      'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=800',
      'https://images.unsplash.com/photo-1529543544282-ea3407407e68?w=800',
    ],
    eventTypes: ['Wedding', 'Engagement', 'Corporate Event', 'Reception'],
    venueType: 'Banquet Hall',
    capacityMin: 200,
    capacityMax: 800,
    startingPrice: 250000,
    amenities: ['Parking', 'Catering', 'Decoration', 'AC', 'Bridal Room', 'DJ/Music', 'Wi-Fi', 'Valet Parking'],
    rating: 4.8,
    featured: true,
  },
  {
    name: 'Emerald Gardens',
    slug: 'emerald-gardens',
    location: 'Alibaug',
    city: 'Mumbai',
    description:
      'A sprawling 3-acre garden venue featuring stunning water features, lush manicured lawns, and enchanting pathways lined with flowering plants. Emerald Gardens offers a magical open-air setting perfect for dream weddings and grand celebrations under the stars.',
    images: [
      'https://images.unsplash.com/photo-1510076857177-7470076d4098?w=800',
      'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800',
      'https://images.unsplash.com/photo-1522413452208-996ff3f3e740?w=800',
      'https://images.unsplash.com/photo-1431540015899-9b4e05eb0048?w=800',
    ],
    eventTypes: ['Wedding', 'Engagement', 'Birthday Party', 'Private Celebration'],
    venueType: 'Lawn/Farmhouse',
    capacityMin: 300,
    capacityMax: 1200,
    startingPrice: 300000,
    amenities: ['Parking', 'Catering', 'Decoration', 'Outdoor Space', 'Bridal Room', 'DJ/Music', 'Wi-Fi', 'Swimming Pool', 'Accommodation'],
    rating: 4.7,
    featured: true,
  },
  {
    name: 'Skyline Terrace',
    slug: 'skyline-terrace',
    location: 'Andheri West',
    city: 'Mumbai',
    description:
      'A chic and contemporary rooftop venue offering stunning panoramic views of the Mumbai city skyline. Skyline Terrace combines modern aesthetics with open-air elegance, making it the perfect choice for sophisticated corporate events, milestone birthday parties, and exclusive cocktail evenings.',
    images: [
      'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=800',
      'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=800',
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    ],
    eventTypes: ['Corporate Event', 'Birthday Party', 'Private Celebration', 'Cocktail Party'],
    venueType: 'Rooftop',
    capacityMin: 50,
    capacityMax: 200,
    startingPrice: 150000,
    amenities: ['Parking', 'Catering', 'AC', 'DJ/Music', 'Wi-Fi', 'Bar'],
    rating: 4.6,
    featured: true,
  },
  {
    name: 'The Palms Resort & Spa',
    slug: 'the-palms-resort-and-spa',
    location: 'Lonavala',
    city: 'Mumbai',
    description:
      'Nestled in the picturesque Sahyadri hills, The Palms Resort & Spa is a luxury destination resort surrounded by lush tropical greenery and breathtaking valley views. With world-class amenities including a helipad and full-service spa, it offers an unparalleled experience for destination weddings and corporate retreats.',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
      'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800',
      'https://images.unsplash.com/photo-1522413452208-996ff3f3e740?w=800',
    ],
    eventTypes: ['Wedding', 'Engagement', 'Corporate Event', 'Conference'],
    venueType: 'Resort',
    capacityMin: 100,
    capacityMax: 500,
    startingPrice: 400000,
    amenities: ['Parking', 'Catering', 'Decoration', 'AC', 'Outdoor Space', 'Bridal Room', 'DJ/Music', 'Wi-Fi', 'Swimming Pool', 'Spa', 'Accommodation', 'Helipad'],
    rating: 4.9,
    featured: true,
  },
  {
    name: 'Crystal Banquets',
    slug: 'crystal-banquets',
    location: 'Thane West',
    city: 'Mumbai',
    description:
      'A contemporary banquet hall offering versatile event spaces that can be customized to suit any occasion. Crystal Banquets features modern interiors with elegant lighting, flexible seating arrangements, and a dedicated team to ensure every event is executed flawlessly.',
    images: [
      'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=800',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800',
      'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800',
    ],
    eventTypes: ['Wedding', 'Engagement', 'Birthday Party', 'Corporate Event', 'Reception'],
    venueType: 'Banquet Hall',
    capacityMin: 150,
    capacityMax: 600,
    startingPrice: 180000,
    amenities: ['Parking', 'Catering', 'Decoration', 'AC', 'Bridal Room', 'DJ/Music', 'Wi-Fi'],
    rating: 4.4,
    featured: false,
  },
  {
    name: 'Azure Bay Convention Centre',
    slug: 'azure-bay-convention-centre',
    location: 'Navi Mumbai',
    city: 'Mumbai',
    description:
      'A state-of-the-art convention centre located near the scenic waterfront of Navi Mumbai. Azure Bay features cutting-edge audiovisual technology, expansive exhibition halls, and modular event spaces designed to host everything from international conferences to grand wedding celebrations.',
    images: [
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800',
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800',
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
    ],
    eventTypes: ['Conference', 'Corporate Event', 'Exhibition', 'Wedding'],
    venueType: 'Convention Centre',
    capacityMin: 500,
    capacityMax: 2000,
    startingPrice: 500000,
    amenities: ['Parking', 'Catering', 'AC', 'Wi-Fi', 'AV Equipment', 'Stage', 'Green Room', 'Valet Parking'],
    rating: 4.5,
    featured: true,
  },
  {
    name: 'The Victorian Manor',
    slug: 'the-victorian-manor',
    location: 'Powai',
    city: 'Mumbai',
    description:
      'A heritage-style boutique hotel exuding colonial charm and old-world elegance. The Victorian Manor features antique furnishings, stained glass windows, and beautifully landscaped courtyards that transport guests to a bygone era of sophistication and grace.',
    images: [
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800',
      'https://images.unsplash.com/photo-1529543544282-ea3407407e68?w=800',
    ],
    eventTypes: ['Wedding', 'Engagement', 'Private Celebration', 'Birthday Party'],
    venueType: 'Hotel',
    capacityMin: 80,
    capacityMax: 350,
    startingPrice: 220000,
    amenities: ['Parking', 'Catering', 'Decoration', 'AC', 'Bridal Room', 'Wi-Fi', 'Accommodation', 'Bar', 'Restaurant'],
    rating: 4.6,
    featured: false,
  },
  {
    name: 'Sunset Point Lawn',
    slug: 'sunset-point-lawn',
    location: 'Karjat',
    city: 'Mumbai',
    description:
      'A picturesque riverside farmhouse venue offering stunning mountain views and rustic open-air charm. Sunset Point Lawn is surrounded by nature, making it an idyllic setting for couples seeking an enchanting countryside wedding or a lively outdoor celebration.',
    images: [
      'https://images.unsplash.com/photo-1431540015899-9b4e05eb0048?w=800',
      'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800',
      'https://images.unsplash.com/photo-1522413452208-996ff3f3e740?w=800',
      'https://images.unsplash.com/photo-1510076857177-7470076d4098?w=800',
    ],
    eventTypes: ['Wedding', 'Engagement', 'Birthday Party', 'Private Celebration'],
    venueType: 'Lawn/Farmhouse',
    capacityMin: 200,
    capacityMax: 800,
    startingPrice: 120000,
    amenities: ['Parking', 'Catering', 'Decoration', 'Outdoor Space', 'Bonfire Area', 'DJ/Music', 'Swimming Pool', 'Accommodation'],
    rating: 4.3,
    featured: false,
  },
  {
    name: 'Regal Towers Banquet',
    slug: 'regal-towers-banquet',
    location: 'Andheri East',
    city: 'Mumbai',
    description:
      'A modern banquet space located in a premium commercial tower in the bustling heart of Andheri East. Regal Towers Banquet offers sleek contemporary interiors, advanced AV equipment, and flexible floor plans perfect for corporate conferences, stylish weddings, and milestone celebrations.',
    images: [
      'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=800',
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
      'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800',
    ],
    eventTypes: ['Wedding', 'Corporate Event', 'Conference', 'Birthday Party'],
    venueType: 'Banquet Hall',
    capacityMin: 100,
    capacityMax: 450,
    startingPrice: 160000,
    amenities: ['Parking', 'Catering', 'Decoration', 'AC', 'DJ/Music', 'Wi-Fi', 'AV Equipment'],
    rating: 4.5,
    featured: false,
  },
  {
    name: 'Ivory Coast Resort',
    slug: 'ivory-coast-resort',
    location: 'Alibaug',
    city: 'Mumbai',
    description:
      'An exclusive beachfront resort offering private beach access and breathtaking Arabian Sea views. Ivory Coast Resort combines tropical luxury with impeccable service, featuring elegant outdoor pavilions, lush gardens, and world-class spa facilities for the ultimate destination event.',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
      'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800',
      'https://images.unsplash.com/photo-1431540015899-9b4e05eb0048?w=800',
    ],
    eventTypes: ['Wedding', 'Engagement', 'Corporate Event', 'Private Celebration'],
    venueType: 'Resort',
    capacityMin: 150,
    capacityMax: 600,
    startingPrice: 350000,
    amenities: ['Parking', 'Catering', 'Decoration', 'AC', 'Outdoor Space', 'Bridal Room', 'DJ/Music', 'Wi-Fi', 'Swimming Pool', 'Beach Access', 'Accommodation', 'Spa'],
    rating: 4.7,
    featured: true,
  },
  {
    name: 'Summit Rooftop Lounge',
    slug: 'summit-rooftop-lounge',
    location: 'Bandra West',
    city: 'Mumbai',
    description:
      'An upscale rooftop venue perched high above Bandra West, offering panoramic views of the Arabian Sea and the iconic Bandra-Worli Sea Link. Summit Rooftop Lounge is the city\'s most sought-after address for intimate celebrations, chic cocktail parties, and exclusive corporate gatherings.',
    images: [
      'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=800',
      'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=800',
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
    ],
    eventTypes: ['Birthday Party', 'Private Celebration', 'Cocktail Party', 'Corporate Event'],
    venueType: 'Rooftop',
    capacityMin: 40,
    capacityMax: 150,
    startingPrice: 180000,
    amenities: ['Catering', 'AC', 'DJ/Music', 'Wi-Fi', 'Bar', 'Valet Parking'],
    rating: 4.8,
    featured: false,
  },
  {
    name: 'Heritage Grand Hotel',
    slug: 'heritage-grand-hotel',
    location: 'Juhu',
    city: 'Mumbai',
    description:
      'A classic 5-star hotel renowned for its heritage architecture, grand ballrooms, and impeccable butler service. Heritage Grand Hotel has been the preferred venue for Mumbai\'s most prestigious weddings, galas, and corporate events for decades, offering an unmatched legacy of luxury and elegance.',
    images: [
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800',
      'https://images.unsplash.com/photo-1529543544282-ea3407407e68?w=800',
    ],
    eventTypes: ['Wedding', 'Engagement', 'Corporate Event', 'Conference', 'Reception', 'Gala'],
    venueType: 'Hotel',
    capacityMin: 200,
    capacityMax: 1000,
    startingPrice: 550000,
    amenities: ['Parking', 'Catering', 'Decoration', 'AC', 'Bridal Room', 'DJ/Music', 'Wi-Fi', 'Swimming Pool', 'Spa', 'Accommodation', 'Valet Parking', 'Butler Service'],
    rating: 4.9,
    featured: true,
  },
  {
    name: 'Meadows Celebration Lawn',
    slug: 'meadows-celebration-lawn',
    location: 'Panvel',
    city: 'Mumbai',
    description:
      'A spacious green celebration lawn ideal for large outdoor events and grand gatherings. Meadows Celebration Lawn offers wide open spaces surrounded by mature trees, providing a natural and serene backdrop for weddings, community events, and corporate team-building activities at an accessible price point.',
    images: [
      'https://images.unsplash.com/photo-1431540015899-9b4e05eb0048?w=800',
      'https://images.unsplash.com/photo-1522413452208-996ff3f3e740?w=800',
      'https://images.unsplash.com/photo-1510076857177-7470076d4098?w=800',
    ],
    eventTypes: ['Wedding', 'Engagement', 'Birthday Party', 'Private Celebration', 'Corporate Event'],
    venueType: 'Lawn/Farmhouse',
    capacityMin: 300,
    capacityMax: 1500,
    startingPrice: 100000,
    amenities: ['Parking', 'Catering', 'Decoration', 'Outdoor Space', 'DJ/Music', 'Generator Backup'],
    rating: 4.2,
    featured: false,
  },
  {
    name: 'Metro Convention Hall',
    slug: 'metro-convention-hall',
    location: 'Goregaon',
    city: 'Mumbai',
    description:
      'A versatile and expansive convention hall strategically located near the Bombay Exhibition Centre in Goregaon. Metro Convention Hall features modular spaces, professional-grade staging, and full logistical support, making it the go-to venue for trade shows, exhibitions, large-scale conferences, and grand weddings.',
    images: [
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
      'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=800',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800',
      'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800',
    ],
    eventTypes: ['Conference', 'Corporate Event', 'Exhibition', 'Wedding', 'Trade Show'],
    venueType: 'Convention Centre',
    capacityMin: 400,
    capacityMax: 1800,
    startingPrice: 350000,
    amenities: ['Parking', 'Catering', 'AC', 'Wi-Fi', 'AV Equipment', 'Stage', 'Green Room', 'Loading Dock'],
    rating: 4.4,
    featured: false,
  },
  {
    name: 'The Orchid Pavilion',
    slug: 'the-orchid-pavilion',
    location: 'Mulund',
    city: 'Mumbai',
    description:
      'An elegant banquet hall distinguished by its stunning indoor garden atrium filled with orchids and tropical plants. The Orchid Pavilion offers a unique blend of indoor comfort and garden-like beauty, creating a serene and visually captivating setting for weddings, engagements, and intimate celebrations.',
    images: [
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800',
      'https://images.unsplash.com/photo-1510076857177-7470076d4098?w=800',
      'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=800',
      'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=800',
    ],
    eventTypes: ['Wedding', 'Engagement', 'Birthday Party', 'Reception', 'Private Celebration'],
    venueType: 'Banquet Hall',
    capacityMin: 100,
    capacityMax: 500,
    startingPrice: 140000,
    amenities: ['Parking', 'Catering', 'Decoration', 'AC', 'Bridal Room', 'DJ/Music', 'Wi-Fi', 'Indoor Garden'],
    rating: 4.5,
    featured: false,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Venue.deleteMany({});
    console.log('Cleared existing venues');

    const createdVenues = await Venue.insertMany(venues);
    console.log(`Seeded ${createdVenues.length} venues successfully`);

    process.exit(0);
  } catch (error) {
    console.error(`Seed Error: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
