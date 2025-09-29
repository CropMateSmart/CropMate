import React, { useState, useMemo, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  Modal,
  TextInput,
  Animated,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const PREDEFINED_TASKS = [
  "Plant Seeds 🌱",
  "Water Crops 💧",
  "Apply Fertilizer 🌿",
  "Harvest Maize 🌽",
  "Scout for Pests 🐞",
];

export default function ScheduleScreen({ navigation }) {
  const [selectedDate, setSelectedDate] = useState("");
  const [tasks, setTasks] = useState({});
  const [isModalVisible, setModalVisible] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  // Animated value for FAB visibility
  const fabAnim = useRef(new Animated.Value(1)).current;

  const handleAddTask = () => {
    if (!selectedDate || !newTaskTitle.trim()) return;

    const newTask = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      time: "All Day",
      reminder: true,
    };

    setTasks((prevTasks) => ({
      ...prevTasks,
      [selectedDate]: [...(prevTasks[selectedDate] || []), newTask],
    }));

    setNewTaskTitle("");
    setModalVisible(false);
  };

  const markedDates = useMemo(() => {
    const marks = {};
    for (const date in tasks) {
      if (tasks[date] && tasks[date].length > 0) {
        marks[date] = { marked: true, dotColor: "#47C14B" };
      }
    }
    if (selectedDate) {
      marks[selectedDate] = {
        ...marks[selectedDate],
        selected: true,
        selectedColor: "#47C14B",
      };
    }
    return marks;
  }, [tasks, selectedDate]);

  // Animate FAB hide/show
  const handleScroll = (event) => {
    const currentOffset = event.nativeEvent.contentOffset.y;

    if (currentOffset > 20) {
      // Hide FAB when scrolling down
      Animated.timing(fabAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      // Show FAB when scrolling up
      Animated.timing(fabAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={26} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Schedule</Text>
        <View style={{ width: 26 }} />
      </View>

      {/* Calendar */}
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markingType="dot"
        markedDates={markedDates}
        theme={{
          todayTextColor: "#47C14B",
          selectedDayBackgroundColor: "#47C14B",
          arrowColor: "#47C14B",
          monthTextColor: "#333",
          textDayFontWeight: "500",
          textMonthFontWeight: "600",
        }}
        style={styles.calendar}
      />

      {/* Section Title */}
      <Text style={styles.sectionTitle}>
        {selectedDate ? `Tasks for ${selectedDate}` : "Select a date to see tasks"}
      </Text>

      {/* Tasks List */}
      {tasks[selectedDate] && tasks[selectedDate].length > 0 ? (
        <FlatList
          data={tasks[selectedDate]}
          keyExtractor={(item) => item.id}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingBottom: 100 }}
          renderItem={({ item }) => (
            <View style={styles.taskCard}>
              <View style={styles.taskHeader}>
                <Text style={styles.taskTitle}>{item.title}</Text>
                {item.reminder && (
                  <Ionicons name="notifications" size={18} color="#47C14B" />
                )}
              </View>
              <Text style={styles.taskTime}>{item.time}</Text>
            </View>
          )}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No tasks for this day. Add one! ✨</Text>
        </View>
      )}

      {/* Animated FAB */}
      <Animated.View
        style={[
          styles.fab,
          {
            transform: [{ scale: fabAnim }],
            opacity: fabAnim,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            if (selectedDate) {
              setModalVisible(true);
            } else {
              alert("Please select a date first!");
            }
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>
      </Animated.View>

      {/* Add Task Modal */}
      <Modal visible={isModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add a New Task</Text>

            {/* Predefined Task Buttons */}
            <View style={styles.predefinedTasksContainer}>
              {PREDEFINED_TASKS.map((task) => (
                <TouchableOpacity
                  key={task}
                  style={styles.predefinedTaskButton}
                  onPress={() => setNewTaskTitle(task)}
                >
                  <Text style={styles.predefinedTaskText}>{task}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Custom Task Input */}
            <TextInput
              style={styles.input}
              placeholder="Or type your own task..."
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
            />

            {/* Action Buttons */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.addButton]}
                onPress={handleAddTask}
              >
                <Text style={styles.buttonText}>Add Task</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2f2f7" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    zIndex: 2,
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#333" },
  calendar: {
    margin: 12,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 2,
    backgroundColor: "#fff",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginHorizontal: 16,
    marginVertical: 12,
    color: "#333",
  },
  taskCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  taskTitle: { fontSize: 16, fontWeight: "600", color: "#333" },
  taskTime: { fontSize: 14, color: "#555" },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 50,
  },
  emptyText: { fontSize: 14, color: "#999" },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#47C14B",
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    zIndex: 999,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: width * 0.9,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    elevation: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 16 },
  predefinedTasksContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 16,
  },
  predefinedTaskButton: {
    backgroundColor: "#f2f2f7",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    margin: 4,
  },
  predefinedTaskText: { color: "#333", fontSize: 14 },
  input: {
    width: "100%",
    height: 44,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 20,
    fontSize: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  cancelButton: { backgroundColor: "#999" },
  addButton: { backgroundColor: "#47C14B" },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 },
});
