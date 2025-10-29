// screens/MyCrops/components/CropCard.js
import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet 
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { CROP_TYPES } from '../utils/constants';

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
          {/* Header with Crop Type Badge */}
          <View style={styles.headerSection}>
            <View style={[styles.cropTypeBadge, { backgroundColor: cropTypeInfo.color + '20' }]}>
              <MaterialCommunityIcons 
                name={cropTypeInfo.icon} 
                size={16} 
                color={cropTypeInfo.color} 
              />
              <Text style={[styles.cropTypeBadgeText, { color: cropTypeInfo.color }]}>
                {cropTypeInfo.name}
              </Text>
            </View>
          </View>

          {/* Content Section */}
          <View style={styles.content}>
            {/* Crop Name */}
            <View style={styles.titleSection}>
              <View style={styles.titleRow}>
                <MaterialCommunityIcons name="sprout" size={18} color="#4CAF50" />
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
              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="texture-box" size={14} color="#666" />
                <Text style={styles.infoText}>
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
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  cropTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  cropTypeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 16,
    gap: 12,
  },
  titleSection: {
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cropName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
    flex: 1,
  },
  infoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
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
    flex: 1,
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