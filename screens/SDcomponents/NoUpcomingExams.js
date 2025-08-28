import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const NoUpcomingExams = () => (
  <View style={styles.container}>
    <Ionicons name="calendar-outline" size={40} color="#9ca3af" />
    <Text style={styles.title}>No Upcoming Exams</Text>
    <Text style={styles.subtitle}>You're all caught up! Stay prepared for future exams.</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 20,
  },
  title: {
    fontSize: 18,
    color: '#fff',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 5,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});

export default NoUpcomingExams;
