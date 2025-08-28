import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';

const InvigilatorDashboard = () => {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Invigilator Dashboard</Text>
      <Text style={styles.welcome}>Welcome, {user?.name || 'Invigilator'}!</Text>
      <Text style={styles.info}>User ID: {user?.userId}</Text>
      <Text style={styles.info}>Role: {user?.role}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f9ff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
  },
  welcome: {
    fontSize: 18,
    color: '#3498db',
    marginBottom: 10,
  },
  info: {
    fontSize: 16,
    color: '#7f8c8d',
    marginBottom: 5,
  },
});

export default InvigilatorDashboard;