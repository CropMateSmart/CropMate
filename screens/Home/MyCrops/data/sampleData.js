// screens/MyCrops/data/sampleData.js
import { CROP_TYPES, GROWTH_STAGES, HEALTH_STATUS, SOIL_TYPES } from '../utils/constants';

export const sampleCrops = [
  {
    id: '1',
    name: 'Tomatoes Field A',
    type: 'Tomato',
    plantedDate: '2024-01-15',
    expectedHarvestDate: '2024-03-20',
    growthStage: 75,
    healthStatus: 'good',
    health: HEALTH_STATUS.GOOD.label, // Keep for backward compatibility
    farmLocation: 'North Field',
    location: 'North Field', // Keep for backward compatibility
    area: '0.5 acres',
    soilType: SOIL_TYPES.LOAMY,
    notes: 'Growing well, watch for aphids',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=300&h=300&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=300&h=300&fit=crop',
    createdAt: '2024-01-15T00:00:00.000Z',
    updatedAt: '2024-01-15T00:00:00.000Z'
  },
  {
    id: '2', 
    name: 'Corn Field B',
    type: 'Corn',
    plantedDate: '2024-01-10',
    expectedHarvestDate: '2024-03-15',
    growthStage: 60,
    healthStatus: 'excellent',
    health: HEALTH_STATUS.EXCELLENT.label, // Keep for backward compatibility
    farmLocation: 'South Field',
    location: 'South Field', // Keep for backward compatibility
    area: '2 acres',
    soilType: SOIL_TYPES.SANDY,
    notes: 'Excellent growth, adequate water',
    image: 'https://images.unsplash.com/photo-1626808642875-0aa545842def?w=300&h=300&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1626808642875-0aa545842def?w=300&h=300&fit=crop',
    createdAt: '2024-01-10T00:00:00.000Z',
    updatedAt: '2024-01-10T00:00:00.000Z'
  },
  {
    id: '3',
    name: 'Lettuce Greenhouse',
    type: 'Lettuce',
    plantedDate: '2024-01-20',
    expectedHarvestDate: '2024-02-28',
    growthStage: 40,
    healthStatus: 'needs-attention',
    health: HEALTH_STATUS.FAIR.label, // Keep for backward compatibility
    farmLocation: 'Greenhouse A',
    location: 'Greenhouse A', // Keep for backward compatibility
    area: '0.25 acres',
    soilType: SOIL_TYPES.LOAMY,
    notes: 'Needs more sunlight and nutrients',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300&h=300&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300&h=300&fit=crop',
    createdAt: '2024-01-20T00:00:00.000Z',
    updatedAt: '2024-01-20T00:00:00.000Z'
  },
  {
    id: '4',
    name: 'Wheat North Field',
    type: 'Wheat',
    plantedDate: '2024-01-05',
    expectedHarvestDate: '2024-04-10',
    growthStage: 85,
    healthStatus: 'excellent',
    health: HEALTH_STATUS.EXCELLENT.label,
    farmLocation: 'North Field',
    location: 'North Field',
    area: '3 acres',
    soilType: SOIL_TYPES.CLAY,
    notes: 'Ready for harvest soon',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=300&h=300&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=300&h=300&fit=crop',
    createdAt: '2024-01-05T00:00:00.000Z',
    updatedAt: '2024-01-05T00:00:00.000Z'
  },
  {
    id: '5',
    name: 'Pineapple Plot',
    type: 'Pineapple',
    plantedDate: '2024-01-25',
    expectedHarvestDate: '2024-06-15',
    growthStage: 25,
    healthStatus: 'good',
    health: HEALTH_STATUS.GOOD.label,
    farmLocation: 'Experimental Plot',
    location: 'Experimental Plot',
    area: '0.1 acres',
    soilType: SOIL_TYPES.SANDY,
    notes: 'New experimental crop, monitoring growth',
    image: 'https://images.unsplash.com/photo-1572859730777-36d18a0e1d32?w=300&h=300&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1572859730777-36d18a0e1d32?w=300&h=300&fit=crop',
    createdAt: '2024-01-25T00:00:00.000Z',
    updatedAt: '2024-01-25T00:00:00.000Z'
  },
  {
    id: '6',
    name: 'Potato Field C',
    type: 'Potato',
    plantedDate: '2024-01-12',
    expectedHarvestDate: '2024-03-25',
    growthStage: 50,
    healthStatus: 'needs-attention',
    health: HEALTH_STATUS.POOR.label,
    farmLocation: 'West Field',
    location: 'West Field',
    area: '1.5 acres',
    soilType: SOIL_TYPES.LOAMY,
    notes: 'Showing signs of disease, needs treatment',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=300&h=300&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=300&h=300&fit=crop',
    createdAt: '2024-01-12T00:00:00.000Z',
    updatedAt: '2024-01-12T00:00:00.000Z'
  }
];