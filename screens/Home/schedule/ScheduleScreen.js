import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  BackHandler,
  TouchableOpacity,
  Text,
  StatusBar
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

// Components
import CalendarView from './components/CalendarView';
import ScheduleHeader from './components/ScheduleHeader';
import SchedulesListView from './components/SchedulesListView';
import ScheduleModal from './components/ScheduleModal';

// Storage
import { saveSchedule, getSchedules } from './utils/storage';

const ScheduleScreen = () => {
  const navigation = useNavigation();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [schedules, setSchedules] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [activeTab, setActiveTab] = useState('calendar');

  useEffect(() => {
    loadSchedules();
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    return () => backHandler.remove();
  }, []);

  const loadSchedules = async () => {
    try {
      const storedSchedules = await getSchedules();
      setSchedules(storedSchedules || []);
    } catch (error) {
      console.error('Error loading schedules:', error);
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
    return true;
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  const handleAddSchedule = () => {
    setSelectedSchedule(null);
    setIsModalVisible(true);
  };

  const handleEditSchedule = (schedule) => {
    setSelectedSchedule(schedule);
    setIsModalVisible(true);
  };

  const handleSaveSchedule = async (scheduleData) => {
    try {
      const newSchedules = selectedSchedule
        ? schedules.map(s => s.id === selectedSchedule.id ? { ...scheduleData, id: s.id } : s)
        : [...schedules, { ...scheduleData, id: Date.now().toString() }];
      
      await saveSchedule(newSchedules);
      setSchedules(newSchedules);
      setIsModalVisible(false);
      setSelectedSchedule(null);
      
      Alert.alert('Success', selectedSchedule ? 'Schedule updated!' : 'Schedule saved!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save schedule');
      console.error('Save error:', error);
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    Alert.alert(
      'Delete Schedule',
      'Are you sure you want to delete this schedule?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const newSchedules = schedules.filter(s => s.id !== scheduleId);
            await saveSchedule(newSchedules);
            setSchedules(newSchedules);
          }
        }
      ]
    );
  };

  const getSchedulesForSelectedDate = () => {
    return schedules.filter(schedule => {
      const scheduleDate = new Date(schedule.date);
      return scheduleDate.toDateString() === selectedDate.toDateString();
    });
  };

  const getAllSchedulesSorted = () => {
    return schedules.sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      <ScheduleHeader onBackPress={handleBackPress} />
      
      {/* Tab Navigation - Improved Design */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'calendar' && styles.activeTab]}
          onPress={() => setActiveTab('calendar')}
        >
          <Ionicons 
            name="calendar" 
            size={20} 
            color={activeTab === 'calendar' ? '#ffffff' : '#2d5a3c'} 
          />
          <Text style={[styles.tabText, activeTab === 'calendar' && styles.activeTabText]}>
            Calendar
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'list' && styles.activeTab]}
          onPress={() => setActiveTab('list')}
        >
          <Ionicons 
            name="list" 
            size={20} 
            color={activeTab === 'list' ? '#ffffff' : '#2d5a3c'} 
          />
          <Text style={[styles.tabText, activeTab === 'list' && styles.activeTabText]}>
            List
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content Area */}
      <View style={styles.content}>
        {activeTab === 'calendar' ? (
          <View style={styles.calendarView}>
            <CalendarView
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
              schedules={schedules}
            />
            <View style={styles.scheduleListContainer}>
              <SchedulesListView
                schedules={getSchedulesForSelectedDate()}
                onEditSchedule={handleEditSchedule}
                onDeleteSchedule={handleDeleteSchedule}
                selectedDate={selectedDate}
                onAddSchedule={handleAddSchedule}
                showDateHeader={true}
              />
            </View>
          </View>
        ) : (
          <View style={styles.listView}>
            <SchedulesListView
              schedules={getAllSchedulesSorted()}
              onEditSchedule={handleEditSchedule}
              onDeleteSchedule={handleDeleteSchedule}
              selectedDate={selectedDate}
              onAddSchedule={handleAddSchedule}
              showDateHeader={false}
            />
          </View>
        )}
      </View>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={handleAddSchedule}
        activeOpacity={0.9}
      >
        <Ionicons name="add" size={28} color="#ffffff" />
      </TouchableOpacity>

      <ScheduleModal
        visible={isModalVisible}
        onClose={() => {
          setIsModalVisible(false);
          setSelectedSchedule(null);
        }}
        onSave={handleSaveSchedule}
        initialData={selectedSchedule}
        selectedDate={selectedDate}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 12,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#2d5a3c',
    shadowColor: '#2d5a3c',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d5a3c',
  },
  activeTabText: {
    color: '#ffffff',
  },
  content: {
    flex: 1,
  },
  calendarView: {
    flex: 1,
  },
  listView: {
    flex: 1,
  },
  scheduleListContainer: {
    flex: 1,
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 100,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2d5a3c',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
});

export default ScheduleScreen;