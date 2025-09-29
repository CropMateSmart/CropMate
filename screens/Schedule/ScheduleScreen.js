import React, { useState } from "react";
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Dimensions } from "react-native";
import { Calendar } from "react-native-calendars";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function ScheduleScreen({ navigation }) {
  const [selectedDate, setSelectedDate] = useState("");
  const [tasks, setTasks] = useState({});

  const addTask = (date) => {
    const newTask = {
      id: Date.now().toString(),
      title: "Plant Maize 🌽",
      time: "09:00 AM",
      reminder: true,
    };
    setTasks({
      ...tasks,
      [date]: [...(tasks[date] || []), newTask],
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Schedule</Text>
        <View style={{ width: 26 }} /> {/* Spacer */}
      </View>

      {/* Calendar */}
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markingType="circle"
        markedDates={{
          [selectedDate]: { selected: true, selectedColor: "#47C14B" },
        }}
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
          contentContainerStyle={{ paddingBottom: 100 }}
          renderItem={({ item }) => (
            <View style={styles.taskCard}>
              <View style={styles.taskHeader}>
                <Text style={styles.taskTitle}>{item.title}</Text>
                {item.reminder && <Ionicons name="notifications" size={18} color="#47C14B" />}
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

      {/* Add Task FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => selectedDate && addTask(selectedDate)}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>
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
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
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
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
});
