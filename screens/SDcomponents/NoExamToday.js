import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const NoExamToday = () => (
  <View style={styles.container}>
    <Ionicons name="checkmark-circle-outline" size={40} color="#10b981" />
    <Text style={styles.mainText}>No Exam Today</Text>
    <Text style={styles.subText}>Enjoy your free day!</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 20,
  },
  mainText: {
    color: '#fff',
    fontSize: 18,
    marginTop: 10,
  },
  subText: {
    color: '#ddd',
    marginTop: 4,
  },
});

export default NoExamToday;
