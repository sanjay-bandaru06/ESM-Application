import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const StudyTips = () => (
  <View style={styles.container}>
    <View style={styles.tip}>
      <Ionicons name="book-outline" size={20} color="#6366f1" />
      <Text style={styles.text}>Create a daily study routine</Text>
    </View>
    <View style={styles.tip}>
      <Ionicons name="time-outline" size={20} color="#8b5cf6" />
      <Text style={styles.text}>Practice with mock exams</Text>
    </View>
    <View style={styles.tip}>
      <Ionicons name="heart-outline" size={20} color="#ec4899" />
      <Text style={styles.text}>Get enough sleep and exercise</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  text: {
    marginLeft: 10,
    color: '#fff',
  },
});

export default StudyTips;
