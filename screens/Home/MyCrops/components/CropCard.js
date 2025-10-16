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
  const healthConfig = HEALTH_STATUS[crop.health] || HEALTH_STATUS.GOOD;

  if (viewMode === 'grid') {
    return (
      <View style={styles.gridCard}>
        {/* Main card press area - covers entire card except action buttons */}
        <TouchableOpacity 
          style={styles.gridContent}
          onPress={onPress}
        >
          <Text style={styles.gridEmoji}>{crop.image}</Text>
          <Text style={styles.gridName} numberOfLines={1}>{crop.name}</Text>
          <Text style={styles.gridType} numberOfLines={1}>{crop.type}</Text>
          
          <View style={[styles.healthBadge, { backgroundColor: healthConfig.color }]}>
            <Text style={styles.healthText}>{healthConfig.label}</Text>
          </View>
          
          <View style={styles.gridLocation}>
            <Ionicons name="location" size={12} color="#7B7B7B" />
            <Text style={styles.locationText} numberOfLines={1}>{crop.location}</Text>
          </View>
        </TouchableOpacity>
        
        {/* Action buttons - separate from main press area */}
        <View style={styles.gridActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => onEdit(crop)}
          >
            <Ionicons name="create-outline" size={16} color="#2196F3" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => onDelete(crop)}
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
        onPress={onPress}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.emoji}>{crop.image}</Text>
          <View style={styles.titleSection}>
            <Text style={styles.name}>{crop.name}</Text>
            <Text style={styles.variety}>{crop.variety}</Text>
          </View>
          <View style={[styles.healthIndicator, { backgroundColor: healthConfig.color }]}>
            <Ionicons name={healthConfig.icon} size={16} color="#FFFFFF" />
            <Text style={styles.healthText}>{healthConfig.label}</Text>
          </View>
        </View>

        <View style={styles.details}>
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="sprout" size={16} color="#666" />
              <Text style={styles.detailText}>{crop.growthStage}</Text>
            </View>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="calendar" size={16} color="#666" />
              <Text style={styles.detailText}>Harvest: {crop.expectedHarvestDate}</Text>
            </View>
          </View>
          
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Ionicons name="location" size={16} color="#666" />
              <Text style={styles.detailText}>{crop.location}</Text>
            </View>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="tape-measure" size={16} color="#666" />
              <Text style={styles.detailText}>{crop.area}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>

      {/* Action buttons - separate from main press area */}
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
    alignItems: 'center',
    marginBottom: 12,
  },
  emoji: {
    fontSize: 32,
    marginRight: 12,
  },
  titleSection: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
  },
  variety: {
    fontSize: 14,
    color: '#7B7B7B',
    marginTop: 2,
  },
  healthIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  healthText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  details: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
    flex: 1, // Add this to make it take available space
  },
  gridEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  gridName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E2E2E',
    textAlign: 'center',
    marginBottom: 2,
  },
  gridType: {
    fontSize: 12,
    color: '#7B7B7B',
    textAlign: 'center',
    marginBottom: 8,
  },
  healthBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  gridLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 11,
    color: '#7B7B7B',
    flex: 1,
  },
  gridActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    width: '100%',
  },
});

export default CropCard;