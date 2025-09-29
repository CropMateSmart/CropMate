import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  TextInput,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { Ionicons } from "@expo/vector-icons";

export default function ScheduleScreen({ navigation }) {
  const [selectedDate, setSelectedDate] = useState("");
  const [tasks, setTasks] = useState({});
  const [modalVisible, setModalVisible] = useState(false);
  const [customTask, setCustomTask] = useState("");

  const presetTasks = [
    "🌱 Plant Seeds",
    "💧 Water Crops",
    "🌽 Harvest Maize",
    "🍅 Harvest Tomatoes",
    "🧪 Fertilize Field",
    "🚜 Plough Land",
  ];

  // Add new task
  const addTask = (date, title) => {
    const newTask = {
      id: Date.now().toString(),
      title,
      time: "09:00 AM",
      reminder: true,
    };
    setTasks({
      ...tasks,
      [date]: [...(tasks[date] || []), newTask],
    });
  };

  // Marked dates for calendar (glow dates with tasks)
  const getMarkedDates = () => {
    let marks = {};
    if (selectedDate) {
      marks[selectedDate] = {
        selected: true,
        selectedColor: "#47C14B",
      };
    }
    Object.keys(tasks).forEach((date) => {
      if (tasks[date].length > 0) {
        marks[date] = {
          marked: true,
          dotColor: "#47C14B",
          ...(date === selectedDate && {
            selected: true,
            selectedColor: "#47C14B",
          }),
        };
      }
    });
    return marks;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Schedule</Text>
        <View style={{ width: 26 }} />
      </View>

      {/* Calendar */}
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markingType="dot"
        markedDates={getMarkedDates()}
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

      {/* Task List */}
      {tasks[selectedDate] && tasks[selectedDate].length > 0 ? (
        <FlatList
          data={tasks[selectedDate]}
          keyExtractor={(item) => item.id}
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
          <Text style={styles.emptyText}>No tasks for this day</Text>
        </View>
      )}

      {/* Add Task Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => selectedDate && setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Add Task Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Task</Text>

            {/* Preset farming tasks */}
            {presetTasks.map((task) => (
              <TouchableOpacity
                key={task}
                style={styles.presetButton}
                onPress={() => {
                  addTask(selectedDate, task);
                  setModalVisible(false);
                }}
              >
                <Text style={styles.presetText}>{task}</Text>
              </TouchableOpacity>
            ))}

            {/* Custom task input */}
            <TextInput
              style={styles.input}
              placeholder="Custom task..."
              value={customTask}
              onChangeText={setCustomTask}
            />
            <TouchableOpacity
              style={styles.addCustomButton}
              onPress={() => {
                if (customTask.trim()) {
                  addTask(selectedDate, customTask.trim());
                  setCustomTask("");
                  setModalVisible(false);
                }
              }}
            >
              <Text style={styles.addCustomText}>+ Add Custom Task</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={{ color: "#555" }}>Cancel</Text>
            </TouchableOpacity>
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
    padding: 16,
    backgroundColor: "#fff",
    elevation: 3,
  },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#333" },
  calendar: {
    margin: 12,
    borderRadius: 12,
    overflow: "hidden",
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
  },
  taskHeader: { flexDirection: "row", justifyContent: "space-between" },
  taskTitle: { fontSize: 16, fontWeight: "600", color: "#333" },
  taskTime: { fontSize: 14, color: "#555", marginTop: 4 },
  emptyState: { flex: 1, alignItems: "center", marginTop: 50 },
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
    elevation: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    elevation: 5,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  presetButton: {
    paddingVertical: 12,
    backgroundColor: "#f2f2f7",
    borderRadius: 10,
    marginVertical: 4,
  },
  presetText: { fontSize: 16, color: "#333", textAlign: "center" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
  },
  addCustomButton: {
    marginTop: 10,
    padding: 12,
    backgroundColor: "#47C14B",
    borderRadius: 10,
  },
  addCustomText: { color: "white", textAlign: "center", fontWeight: "600" },
  closeButton: {
    marginTop: 10,
    alignItems: "center",
  },
});
