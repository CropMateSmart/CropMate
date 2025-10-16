// screens/MyCrops/data/sampleData.js
import { CROP_TYPES, GROWTH_STAGES, HEALTH_STATUS, SOIL_TYPES } from '../utils/constants';

export const sampleCrops = [
  {
    id: '1',
    name: 'Tomatoes',
    type: CROP_TYPES.FRUIT,
    variety: 'Cherry Tomatoes',
    plantedDate: '2024-01-15',
    expectedHarvestDate: '2024-03-20',
    growthStage: GROWTH_STAGES.FLOWERING,
    health: HEALTH_STATUS.GOOD.label,
    location: 'Field A',
    area: '0.5 acres',
    soilType: SOIL_TYPES.LOAMY,
    notes: 'Growing well, watch for aphids',
    image: '🍅'
  },
  {
    id: '2', 
    name: 'Corn',
    type: CROP_TYPES.GRAIN,
    variety: 'Sweet Corn',
    plantedDate: '2024-01-10',
    expectedHarvestDate: '2024-03-15',
    growthStage: GROWTH_STAGES.VEGETATIVE,
    health: HEALTH_STATUS.EXCELLENT.label,
    location: 'Field B',
    area: '2 acres',
    soilType: SOIL_TYPES.SANDY,
    notes: 'Excellent growth, adequate water',
    image: '🌽'
  },
  {
    id: '3',
    name: 'Lettuce',
    type: CROP_TYPES.LEAFY_GREEN,
    variety: 'Romaine',
    plantedDate: '2024-01-20',
    expectedHarvestDate: '2024-02-28',
    growthStage: GROWTH_STAGES.SEEDLING,
    health: HEALTH_STATUS.FAIR.label,
    location: 'Greenhouse',
    area: '0.25 acres',
    soilType: SOIL_TYPES.LOAMY,
    notes: 'Needs more sunlight',
    image: '🥬'
  }
];