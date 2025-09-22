export const agronomistsData = [
  {
    id: 1,
    name: 'Dr. Sarah Johnson',
    specialty: 'Soil Science & Crop Nutrition',
    distance: '2.5 km',
    rating: 4.8,
    reviews: 124,
    available: true,
    phone: '+1234567890',
    experience: '12 years',
    languages: ['English', 'Spanish'],
    latitude: -26.1885,
    longitude: 28.3206,
    profileImage: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop&crop=face',
    farmSpecialties: ['Corn', 'Wheat', 'Soybeans']
  },
  {
    id: 2,
    name: 'Prof. Michael Chen',
    specialty: 'Plant Pathology & Disease Control',
    distance: '5.2 km',
    rating: 4.9,
    reviews: 89,
    available: true,
    phone: '+1234567891',
    experience: '15 years',
    languages: ['English', 'Mandarin'],
    latitude: -26.1920,
    longitude: 28.3250,
    profileImage: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face',
    farmSpecialties: ['Tomatoes', 'Potatoes', 'Vegetables']
  },
  {
    id: 3,
    name: 'Dr. Amina Okafor',
    specialty: 'Organic Farming & Sustainability',
    distance: '7.8 km',
    rating: 4.7,
    reviews: 67,
    available: false,
    phone: '+1234567892',
    experience: '8 years',
    languages: ['English', 'French', 'Yoruba'],
    latitude: -26.1950,
    longitude: 28.3180,
    profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face',
    farmSpecialties: ['Organic Crops', 'Herbs', 'Fruits']
  },
  {
    id: 4,
    name: 'Dr. James Wilson',
    specialty: 'Water Management & Irrigation',
    distance: '10.3 km',
    rating: 4.6,
    reviews: 156,
    available: true,
    phone: '+1234567893',
    experience: '18 years',
    languages: ['English', 'Afrikaans'],
    latitude: -26.1850,
    longitude: 28.3150,
    profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    farmSpecialties: ['Rice', 'Cotton', 'Sugarcane']
  },
  {
    id: 5,
    name: 'Dr. Maria Rodriguez',
    specialty: 'Crop Genetics & Breeding',
    distance: '12.1 km',
    rating: 4.8,
    reviews: 92,
    available: true,
    phone: '+1234567894',
    experience: '10 years',
    languages: ['English', 'Spanish', 'Portuguese'],
    latitude: -26.1980,
    longitude: 28.3220,
    profileImage: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face',
    farmSpecialties: ['Hybrid Crops', 'Research', 'Development']
  }
];

export const filterOptions = [
  { label: 'All Agronomists', value: 'all' },
  { label: 'Available Now', value: 'available' },
  { label: 'Highest Rated', value: 'rating' },
  { label: 'Nearest First', value: 'distance' },
  { label: 'Most Experienced', value: 'experience' }
];

export const sortOptions = [
  { label: 'A-Z', value: 'name' },
  { label: 'Distance', value: 'distance' },
  { label: 'Rating', value: 'rating' },
  { label: 'Experience', value: 'experience' }
];