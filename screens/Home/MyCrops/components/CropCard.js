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

const CropCard = ({ 
  crop, 
  index = 0,
  onEdit, 
  onDelete, 
  onPress 
}) => {
  const healthColors = {
    excellent: '#10B981',
    good: '#3B82F6',
    'needs-attention': '#F59E0B',
  };

  const healthGlowColors = {
    excellent: '#10B981',
    good: '#3B82F6',  
    'needs-attention': '#F59E0B',
  };

  const healthTextColors = {
    excellent: '#059669',
    good: '#1D4ED8',
    'needs-attention': '#D97706',
  };

  const healthLabels = {
    excellent: 'Excellent',
    good: 'Good',
    'needs-attention': 'Needs Attention',
  };

  const getProgressBarColor = (percentage) => {
    if (percentage < 20) return '#EF4444';
    if (percentage < 50) return '#F59E0B';
    return '#10B981';
  };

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

  const currentHealth = crop.healthStatus || crop.health;
  const glowColor = healthGlowColors[currentHealth] || healthGlowColors.good;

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
          {/* Image Section */}
          <View style={styles.imageContainer}>
            <Image 
              source={{ uri: crop.imageUrl || crop.image }} 
              style={styles.cropImage}
              resizeMode="cover"
            />
            <View style={styles.healthBadgeContainer}>
              <View 
                style={[
                  styles.healthBadge,
                  { backgroundColor: healthColors[currentHealth] }
                ]}
              >
                <Text style={styles.healthBadgeText}>
                  {healthLabels[currentHealth]}
                </Text>
              </View>
            </View>
          </View>

          {/* Content Section */}
          <View style={styles.content}>
            {/* Crop Name and Type - Name is hidden but preserved in structure */}
            <View style={styles.titleSection}>
              <View style={styles.titleRow}>
                <MaterialCommunityIcons name="sprout" size={16} color="#4CAF50" />
                <Text style={styles.cropName} numberOfLines={1}>
                  {crop.name}
                </Text>
              </View>
              {/* Hidden crop type - preserved for notifications but not visible */}
              <Text style={styles.hiddenCropType} numberOfLines={1}>
                {crop.type}
              </Text>
            </View>

            {/* Location */}
            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Ionicons name="location-outline" size={16} color="#666" />
                <Text style={styles.detailText} numberOfLines={1}>
                  {crop.farmLocation || crop.location}
                </Text>
              </View>
            </View>

            {/* Growth Stage */}
            <View style={styles.growthSection}>
              <View style={styles.growthHeader}>
                <View style={styles.detailItem}>
                  <MaterialCommunityIcons name="activity" size={16} color="#666" />
                  <Text style={styles.detailText}>Growth Stage</Text>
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
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => onDelete(crop)}
              >
                <Ionicons name="trash-outline" size={18} color="#F44336" />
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
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
    backgroundColor: 'transparent',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    margin: 2, // Creates space for the glow to show around the edges
  },
  imageContainer: {
    position: 'relative',
    height: 160,
  },
  cropImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F8F8F8',
  },
  healthBadgeContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  healthBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  healthBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 16,
    gap: 12,
  },
  titleSection: {
    gap: 2,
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
  hiddenCropType: {
    fontSize: 0,
    height: 0,
    opacity: 0,
    marginLeft: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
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
    justifyContent: 'flex-end',
    gap: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
  },
});

export default CropCard;