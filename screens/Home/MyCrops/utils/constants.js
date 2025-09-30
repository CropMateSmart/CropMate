// screens/MyCrops/utils/constants.js
export const CROP_TYPES = {
  VEGETABLE: 'Vegetable',
  FRUIT: 'Fruit', 
  GRAIN: 'Grain',
  LEGUME: 'Legume',
  ROOT: 'Root Vegetable',
  LEAFY_GREEN: 'Leafy Green',
  HERB: 'Herb'
};

export const GROWTH_STAGES = {
  PLANNING: 'Planning',
  SEEDLING: 'Seedling', 
  VEGETATIVE: 'Vegetative',
  FLOWERING: 'Flowering',
  FRUITING: 'Fruiting',
  HARVESTING: 'Harvesting',
  COMPLETED: 'Completed'
};

export const HEALTH_STATUS = {
  EXCELLENT: { label: 'Excellent', color: '#4CAF50', icon: 'checkmark-circle' },
  GOOD: { label: 'Good', color: '#8BC34A', icon: 'leaf' },
  FAIR: { label: 'Needs Attention', color: '#FF9800', icon: 'alert-circle' },
  POOR: { label: 'Critical', color: '#F44336', icon: 'warning' }
};

export const SOIL_TYPES = {
  CLAY: 'Clay',
  SANDY: 'Sandy', 
  LOAMY: 'Loamy',
  SILTY: 'Silty'
};

export const FILTER_OPTIONS = {
  ALL: 'all',
  NEEDS_CARE: 'needs_care',
  READY_HARVEST: 'ready_harvest',
  BY_TYPE: 'type'
};

export const SORT_OPTIONS = {
  NAME: 'name',
  PLANT_DATE: 'plant_date', 
  HARVEST_DATE: 'harvest_date',
  HEALTH: 'health'
};

export const STORAGE_KEYS = {
  CROPS_DATA: '@mycrops_data',
  SYNC_QUEUE: '@mycrops_sync_queue'
};