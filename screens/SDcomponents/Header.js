import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const Header = ({ authSession, studentData, logout }) => (
  <View style={styles.header}>
    <View style={styles.headerTop}>
      <View>
        <Text style={styles.welcomeText}>Welcome back,</Text>
        <Text style={styles.studentName}>{authSession?.name}! 👋</Text>
        {studentData && (
          <Text style={styles.studentDetail}>
            {studentData.regNo} • {studentData.department} - Sem {studentData.semester}
          </Text>
        )}
      </View>
      <TouchableOpacity onPress={logout} style={styles.logoutButton}>
        <Ionicons name="log-out-outline" size={24} color="white" />
      </TouchableOpacity>
    </View>
  </View>
);

const styles = StyleSheet.create({
  header: {
    marginBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 16,
    color: '#fff',
  },
  studentName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  studentDetail: {
    color: '#eee',
    marginTop: 4,
  },
  logoutButton: {
    padding: 10,
  },
});

export default Header;
