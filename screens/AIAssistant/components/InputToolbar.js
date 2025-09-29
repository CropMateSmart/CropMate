// screens/AIAssistant/components/InputToolbar.js
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Keyboard } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

const InputToolbar = ({ inputText, onInputChange, onSend, onAttach, onRecord }) => {
  const [isRecording, setIsRecording] = useState(false);

  const handleSend = () => {
    if (inputText.trim()) {
      onSend();
      Keyboard.dismiss();
    }
  };

  const handleRecordPress = () => {
    if (isRecording) {
      // Stop recording
      setIsRecording(false);
      onRecord(false);
    } else {
      // Start recording
      setIsRecording(true);
      onRecord(true);
    }
  };

  return (
    <View style={styles.container}>
      {/* Attachment Button */}
      <TouchableOpacity style={styles.attachmentButton} onPress={onAttach}>
        <Ionicons name="attach" size={24} color="#47C14B" />
      </TouchableOpacity>

      {/* Input Field */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={onInputChange}
          placeholder="Type a message..."
          placeholderTextColor="#9B9B9B"
          multiline
          maxHeight={100}
        />
      </View>

      {/* Action Buttons */}
      {inputText.trim() ? (
        <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
          <Ionicons name="send" size={20} color="white" />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity 
          style={[
            styles.recordButton,
            isRecording && styles.recordingButton
          ]} 
          onPress={handleRecordPress}
        >
          <MaterialIcons 
            name={isRecording ? "stop" : "keyboard-voice"} 
            size={24} 
            color={isRecording ? "white" : "#47C14B"} 
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginBottom:90,
  },
  attachmentButton: {
    padding: 8,
    marginRight: 8,
  },
  inputContainer: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    borderRadius: 20,
    maxHeight: 100,
  },
  textInput: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    color: '#1A1A1A',
    textAlignVertical: 'center',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#47C14B',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  recordButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  recordingButton: {
    backgroundColor: '#FF6B6B',
  },
});

export default InputToolbar;