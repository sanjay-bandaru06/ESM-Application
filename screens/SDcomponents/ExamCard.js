import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ExamCard = ({ exam, isToday = false, formatDate, getTimeUntilExam }) => (
  <View style={[styles.examCard, isToday && styles.todayExamCard]}>
    <View style={styles.examHeader}>
      <Text style={[styles.examSubject, isToday && styles.todayExamText]}>
        {exam.exam.subject}
      </Text>
      <Text style={[styles.examCode, isToday && styles.todayExamCode]}>
        {exam.exam.subjectCode}
      </Text>
    </View>

    <View style={styles.examDetails}>
      <View style={styles.examDetailRow}>
        <Ionicons name="calendar-outline" size={16} color="#666" />
        <Text style={styles.examDetailText}>{formatDate(exam.exam.date)}</Text>
      </View>

      <View style={styles.examDetailRow}>
        <Ionicons name="time-outline" size={16} color="#666" />
        <Text style={styles.examDetailText}>
          {exam.exam.time === 'FN' ? 'Forenoon (9:00 AM)' : 'Afternoon (2:00 PM)'}
        </Text>
      </View>

      <View style={styles.examDetailRow}>
        <Ionicons name="location-outline" size={16} color="#666" />
        <Text style={styles.examDetailText}>
          Room {exam.room.room_no}, Block {exam.room.block}
        </Text>
      </View>

      <View style={styles.examDetailRow}>
        <Ionicons name="bookmark-outline" size={16} color="#666" />
        <Text style={styles.examDetailText}>Seat {exam.seatNumber}</Text>
      </View>

      {exam.invigilator && (
        <View style={styles.examDetailRow}>
          <Ionicons name="person-outline" size={16} color="#666" />
          <Text style={styles.examDetailText}>
            {exam.invigilator.facultyName}
          </Text>
        </View>
      )}
    </View>

    {!isToday && (
      <View style={styles.timeRemaining}>
        <Text style={styles.timeRemainingText}>
          {getTimeUntilExam(exam.exam.date, exam.exam.time)}
        </Text>
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  examCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  todayExamCard: {
    borderColor: '#f59e0b',
    borderWidth: 2,
  },
  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  examSubject: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#333',
  },
  examCode: {
    fontSize: 14,
    color: '#666',
  },
  todayExamText: {
    color: '#f59e0b',
  },
  todayExamCode: {
    color: '#f59e0b',
  },
  examDetails: {
    marginTop: 10,
  },
  examDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  examDetailText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#444',
  },
  timeRemaining: {
    marginTop: 10,
    alignItems: 'flex-end',
  },
  timeRemainingText: {
    fontStyle: 'italic',
    color: '#6366f1',
  },
});

export default ExamCard;
