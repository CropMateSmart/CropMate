// screens/MyCrops/components/CropCard.js
import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet,
  Image
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { CROP_TYPES } from '../utils/constants';

// Import crop images
import cerealsImage from '../CropImages/Cereals.jpeg';
import vegetablesImage from '../CropImages/Vegetables.jpeg';
import fruitsImage from '../CropImages/fruits.jpeg';
import legumesImage from '../CropImages/Legumes.jpeg';
import rootCropsImage from '../CropImages/Root_Crops.jpeg';
import oilseedsImage from '../CropImages/Oilseeds.png';
import fiberCropsImage from '../CropImages/Fiber.png';
import sugarCropsImage from '../CropImages/Sugar.jpeg';
import forageCropsImage from '../CropImages/Forage.png';
import herbsSpicesImage from '../CropImages/Basil.jpeg';

// Map crop types to their images
const CROP_IMAGES = {
  cereals: cerealsImage,
  vegetables: vegetablesImage,
  fruits: fruitsImage,
  legumes: legumesImage,
  root_crops: rootCropsImage,
  oilseeds: oilseedsImage,
  fiber_crops: fiberCropsImage,
  sugar_crops: sugarCropsImage,
  forage_crops: forageCropsImage,
  herbs_spices: herbsSpicesImage,
};

const CropCard = ({ 
  crop, 
  viewMode = 'list',
  onEdit, 
  onDelete, 
  onPress 
}) => {
  const getProgressBarColor = (percentage) => {
    if (percentage < 20) return '#EF4444';
    if (percentage < 50) return '#F59E0B';
    return '#10B981';
  };

  const getCropTypeInfo = () => {
    return Object.values(CROP_TYPES).find(type => type.id === crop.cropType) || CROP_TYPES.VEGETABLES;
  };

  const cropTypeInfo = getCropTypeInfo();
  const glowColor = cropTypeInfo.color;
  const cropImage = CROP_IMAGES[crop.cropType];

  const ProgressBar = ({ value }) => {
    const progressColor = getProgressBarColor(value);
    
    return (
      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <View 
            style={[
              styles.progressFill,
              { 
                width: `${value}%`,
                backgroundColor: progressColor
              }
            ]} 
          />
        </View>
      </View>
    );
  };

  return (
    <TouchableOpacity 
      style={styles.cardContainer}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* Outer Glow Container */}
      <View style={[
        styles.glowContainer,
        { 
          shadowColor: glowColor,
          backgroundColor: 'transparent'
        }
      ]}>
        {/* Main Card Content */}
        <View style={styles.card}>
          {/* Crop Image Section */}
          <View style={styles.imageSection}>
            {cropImage ? (
              <Image 
                source={cropImage} 
                style={styles.cropImage}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.imagePlaceholder, { backgroundColor: cropTypeInfo.color + '20' }]}>
                <MaterialCommunityIcons 
                  name={cropTypeInfo.icon} 
                  size={32} 
                  color={cropTypeInfo.color} 
                />
              </View>
            )}
          </View>

          {/* Content Section */}
          <View style={styles.content}>
            {/* Header with Crop Type Badge */}
            <View style={styles.headerSection}>
              <View style={[styles.cropTypeBadge, { backgroundColor: cropTypeInfo.color + '20' }]}>
                <MaterialCommunityIcons 
                  name={cropTypeInfo.icon} 
                  size={14} 
                  color={cropTypeInfo.color} 
                />
                <Text style={[styles.cropTypeBadgeText, { color: cropTypeInfo.color }]}>
                  {cropTypeInfo.name}
                </Text>
              </View>
            </View>

            {/* Crop Name */}
            <View style={styles.titleSection}>
              <View style={styles.titleRow}>
                <MaterialCommunityIcons name="sprout" size={16} color="#4CAF50" />
                <Text style={styles.cropName} numberOfLines={1}>
                  {crop.cropName}
                </Text>
              </View>
            </View>

            {/* Farm & Area Info */}
            <View style={styles.infoSection}>
              <View style={styles.infoRow}>
                <Ionicons name="business-outline" size={14} color="#666" />
                <Text style={styles.infoText} numberOfLines={1}>
                  {crop.farmName}
                </Text>
              </View>
              <View style={styles.areaContainer}>
                <MaterialCommunityIcons name="texture-box" size={14} color="#666" />
                <Text style={styles.areaText}>
                  {crop.area} ha
                </Text>
              </View>
            </View>

            {/* Growth Stage */}
            <View style={styles.growthSection}>
              <View style={styles.growthHeader}>
                <View style={styles.infoRow}>
                  <MaterialCommunityIcons name="chart-line" size={14} color="#666" />
                  <Text style={styles.infoText}>Growth Stage</Text>
                </View>
                <Text style={[styles.growthPercentage, { color: getProgressBarColor(crop.growthStage) }]}>
                  {crop.growthStage}%
                </Text>
              </View>
              <ProgressBar value={crop.growthStage} />
            </View>

            {/* Action Buttons */}
            <View style={styles.actions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => onEdit(crop)}
              >
                <Ionicons name="create-outline" size={18} color="#2196F3" />
                <Text style={styles.actionButtonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => onDelete(crop)}
              >
                <Ionicons name="trash-outline" size={18} color="#F44336" />
                <Text style={styles.actionButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 16,
  },
  glowContainer: {
    borderRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    backgroundColor: 'transparent',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    margin: 2,
  },
  imageSection: {
    height: 180,
    width: '100%',
  },
  cropImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 16,
    gap: 12,
  },
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cropTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  cropTypeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  titleSection: {
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cropName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E2E2E',
    flex: 1,
  },
  infoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
  },
  areaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  areaText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  growthSection: {
    gap: 8,
  },
  growthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  growthPercentage: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressContainer: {
    width: '100%',
  },
  progressBackground: {
    height: 6,
    backgroundColor: '#E8E8E8',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
    gap: 6,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
  },
});

export default CropCard;