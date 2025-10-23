// screens/MyCrops/components/CropCard.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { HEALTH_STATUS } from '../utils/constants';

const CropCard = ({ 
  crop, 
  viewMode = 'list', 
  onEdit, 
  onDelete, 
  onPress 
}) => {
  // FIXED: Health config lookup
  const healthConfig = Object.values(HEALTH_STATUS).find(status => status.label === crop.health) || HEALTH_STATUS.GOOD;

  const handlePress = () => {
    console.log('🟡 CropCard pressed:', crop.name);
    if (onPress) {
      onPress(crop);
    }
  };

  const handleEdit = () => {
    console.log('🟡 Edit pressed:', crop.name);
    if (onEdit) {
      onEdit(crop);
    }
  };

  const handleDelete = () => {
    console.log('🟡 Delete pressed:', crop.name);
    if (onDelete) {
      onDelete(crop);
    }
  };

  if (viewMode === 'grid') {
    return (
      <View style={styles.gridCard}>
        {/* Main card press area - covers entire card except action buttons */}
        <TouchableOpacity 
          style={styles.gridContent}
          onPress={handlePress}
          activeOpacity={0.7}
        >
          <Text style={styles.gridEmoji}>{crop.image || '🌱'}</Text>
          
          {/* Crop name with better spacing */}
          <View style={styles.gridTitleContainer}>
            <Text style={styles.gridName} numberOfLines={2}>{crop.name || 'Unnamed Crop'}</Text>
          </View>
          
          <Text style={styles.gridType} numberOfLines={1}>{crop.type || 'No Type'}</Text>
          
          {/* Health badge with better spacing */}
          <View style={[styles.healthBadge, { backgroundColor: healthConfig.color }]}>
            <Text style={styles.healthText}>{healthConfig.label}</Text>
          </View>
          
          {/* Location with better spacing */}
          <View style={styles.gridLocation}>
            <Ionicons name="location" size={12} color="#7B7B7B" />
            <Text style={styles.locationText} numberOfLines={1}>{crop.location || 'No Location'}</Text>
          </View>
        </TouchableOpacity>
        
        {/* Action buttons - separate from main press area */}
        <View style={styles.gridActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleEdit}
          >
            <Ionicons name="create-outline" size={16} color="#2196F3" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={16} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // List view
  return (
    <View style={styles.listCard}>
      {/* Main card press area - covers most of the card */}
      <TouchableOpacity 
        style={styles.listContent}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.emoji}>{crop.image || '🌱'}</Text>
          
          {/* Improved title section with better spacing */}
          <View style={styles.titleSection}>
            <View style={styles.titleRow}>
              <Text style={styles.name} numberOfLines={1}>{crop.name || 'Unnamed Crop'}</Text>
            </View>
            <Text style={styles.variety} numberOfLines={1}>{crop.variety || 'No Variety'}</Text>
          </View>

          {/* Health status moved to far right */}
          <View style={styles.healthActionsContainer}>
            <View style={[styles.healthIndicator, { backgroundColor: healthConfig.color }]}>
              <Ionicons name={healthConfig.icon} size={14} color="#FFFFFF" />
              <Text style={styles.healthText} numberOfLines={1}>
                {healthConfig.label}
              </Text>
            </View>
            
            {/* Action buttons aligned under health status */}
            <View style={styles.actions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={handleEdit}
              >
                <Ionicons name="create-outline" size={18} color="#2196F3" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={handleDelete}
              >
                <Ionicons name="trash-outline" size={18} color="#F44336" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Improved details section with better spacing */}
        <View style={styles.details}>
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="sprout" size={16} color="#666" />
              <Text style={styles.detailText} numberOfLines={1}>
                {crop.growthStage || 'Unknown'}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="calendar" size={16} color="#666" />
              <Text style={styles.detailText} numberOfLines={1}>
                {crop.expectedHarvestDate ? new Date(crop.expectedHarvestDate).toLocaleDateString() : 'Not set'}
              </Text>
            </View>
          </View>
          
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Ionicons name="location" size={16} color="#666" />
              <Text style={styles.detailText} numberOfLines={1}>
                {crop.location || 'No Location'}
              </Text>
            </View>
            <View style={styles.detailItem}>
              {/* Added margin to move area to the right */}
              <View style={styles.areaContainer}>
                <MaterialCommunityIcons name="tape-measure" size={16} color="#666" />
                <Text style={styles.detailText} numberOfLines={1}>
                  {crop.area || 'No Area'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  // List View Styles
  listCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  listContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  emoji: {
    fontSize: 32,
    marginRight: 12,
    marginTop: 2,
  },
  titleSection: {
    flex: 1,
    marginRight: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
    flex: 1,
  },
  variety: {
    fontSize: 14,
    color: '#7B7B7B',
  },
  // New container for health and actions
  healthActionsContainer: {
    alignItems: 'flex-end',
    minWidth: 80, // Minimum width to prevent squeezing
  },
  healthIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
    marginBottom: 8, // Space between health and buttons
  },
  healthText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  details: {
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  // New container for area to add spacing
  areaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8, // Added margin to move area to the right
  },

  // Grid View Styles
  gridCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    flex: 1,
    margin: 4,
    minWidth: 150,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  gridContent: {
    alignItems: 'center',
    width: '100%',
    flex: 1,
  },
  gridEmoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  gridTitleContainer: {
    width: '100%',
    marginBottom: 4,
  },
  gridName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E2E2E',
    textAlign: 'center',
    lineHeight: 20,
  },
  gridType: {
    fontSize: 12,
    color: '#7B7B7B',
    textAlign: 'center',
    marginBottom: 10,
  },
  healthBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginBottom: 10,
    minWidth: 70,
  },
  gridLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: '100%',
    justifyContent: 'center',
  },
  locationText: {
    fontSize: 11,
    color: '#7B7B7B',
    flexShrink: 1,
  },
  gridActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    width: '100%',
  },
});

export default CropCard;