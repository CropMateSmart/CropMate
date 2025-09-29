import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { Ionicons } from "@expo/vector-icons";

export default function ScheduleScreen({ navigation }) {
  const [selectedDate, setSelectedDate] = useState("");
  const [tasks, setTasks] = useState({});
  const [modalVisible, setModalVisible] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const quickTasks = ["🌱 Plant Seeds", "💧 Water Crops", "🌾 Harvest"];

  const addTask = (title) => {
    if (!selectedDate) return;
    const newTask = {
      id: Date.now().toString(),
      title: title || newTaskTitle,
      time: "09:00 AM",
      reminder: true,
    };
    setTasks({
      ...tasks,
      [selectedDate]: [...(tasks[selectedDate] || []), newTask],
    });
    setNewTaskTitle("");
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Schedule</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Calendar */}
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={{
          [selectedDate]: { selected: true, selectedColor: "#47C14B" },
        }}
      />

      {/* Task Section */}
      <Text style={styles.sectionTitle}>
        Tasks for {selectedDate || "Select a date"}
      </Text>

      <FlatList
        data={tasks[selectedDate] || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.taskCard}>
            <Text style={styles.taskTitle}>{item.title}</Text>
            <Text style={styles.taskTime}>{item.time}</Text>
            {item.reminder && <Text style={styles.reminder}>🔔 Reminder</Text>}
          </View>
        )}
        ListEmptyComponent={
          selectedDate ? (
            <Text style={{ textAlign: "center", color: "#999", marginTop: 20 }}>
              No tasks yet. Add one with the + button!
            </Text>
          ) : null
        }
      />

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>

      {/* Add Task Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Task</Text>

            {/* Quick Task Buttons */}
            <ScrollView
              horizontal={true}
              contentContainerStyle={styles.quickTaskRow}
              showsHorizontalScrollIndicator={false}
            >
              {quickTasks.map((qt) => (
                <TouchableOpacity
                  key={qt}
                  style={styles.quickTaskButton}
                  onPress={() => addTask(qt)}
                >
                  <Text style={styles.quickTaskText}>{qt}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Custom Task Input */}
            <TextInput
              style={styles.input}
              placeholder="Custom task..."
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
            />
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => addTask(newTaskTitle)}
            >
              <Text style={styles.addBtnText}>Add Task</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelBtn}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9f9f9" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#fff",
    elevation: 2,
  },
  headerTitle: { fontSize: 18, fontWeight: "600", color: "#333" },
  sectionTitle: { fontSize: 16, fontWeight: "600", margin: 12 },
  taskCard: {
    backgroundColor: "#fff",
    padding: 12,
    marginHorizontal: 12,
    marginVertical: 6,
    borderRadius: 8,
    elevation: 2,
  },
  taskTitle: { fontSize: 16, fontWeight: "500" },
  taskTime: { fontSize: 14, color: "#555" },
  reminder: { fontSize: 12, color: "#47C14B" },
  fab: {
    position: "absolute",
    bottom: 100,
    right: 20,
    backgroundColor: "#47C14B",
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    zIndex: 1,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "600", marginBottom: 16 },
  quickTaskRow: { flexDirection: "row",alignItems: "center",paddingHorizontal: 5, },
  quickTaskButton: {
    backgroundColor: "#E8F5E9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    marginHorizontal: 5
  },
  quickTaskText: { fontSize: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    marginBottom: 16,
  },
  addBtn: {
    backgroundColor: "#47C14B",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  addBtnText: { color: "#fff", fontWeight: "600" },
  cancelBtn: {
    marginTop: 12,
    textAlign: "center",
    color: "#999",
  },
});
