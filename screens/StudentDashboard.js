



import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Dimensions,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';import AsyncStorage from '@react-native-async-storage/async-storage';

// import { useToast } from '../contexts/ToastContext';

import  Header  from './SDcomponents/Header';
import  ExamCard  from './SDcomponents/ExamCard';
import  MotivationalQuote  from './SDcomponents/MotivationalQuote';
import  NoExamToday  from './SDcomponents/NoExamToday';
import  NoUpcomingExams  from './SDcomponents/NoUpcomingExams';
import StudyTips from './SDcomponents/StudyTips';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
const { width } = Dimensions.get('window');
const API_BASE_URL = 'https://esm-backend-p334.onrender.com';

const StudentDashboard = ({ logout, navigation }) => {
  const [studentData, setStudentData] = useState(null);
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [todayExam, setTodayExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [authSession, setAuthSession] = useState(null);
  // const { showToast } = useToast();

  const motivationalQuotes = [
    "Success is not final, failure is not fatal: it is the courage to continue that counts. 💪",
    "The future belongs to those who believe in the beauty of their dreams. ✨",
    "Education is the most powerful weapon which you can use to change the world. 🌟",
    "Your only limit is your mind. Keep pushing forward! 🚀",
    "Every expert was once a beginner. Every pro was once an amateur. 📚",
  ];

  const [motivationalQuote] = useState(
    motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]
  );

  useEffect(() => {
    loadAuthSession();
  }, []);

  useEffect(() => {
    if (authSession?.userId) {
      fetchStudentData();
    }
  }, [authSession]);
const handleLogout = async () => {
  console.log("hello")
  try {
    await logout();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  } catch (error) {
    console.error('Error logging out:', error);
    Alert.alert('Error', 'Failed to logout. Please try again.');
  }
};


  const loadAuthSession = async () => {
    try {
      const authData = await AsyncStorage.getItem('authSession');
      if (authData) {
        setAuthSession(JSON.parse(authData));
      }
    } catch (error) {
      console.error('Error loading auth session:', error);
    }
  };

  const fetchStudentData = async () => {
    try {
      setLoading(true);

      const [studentsRes, allocationsRes, examsRes, facultyAllocationsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/students`),
        axios.get(`${API_BASE_URL}/api/allocations`),
        axios.get(`${API_BASE_URL}/api/exam-schedules`),
        axios.get(`${API_BASE_URL}/api/faculty-allocations`)
      ]);

      const student = studentsRes.data.find(s => s.regNo === authSession.userId);
      if (!student) throw new Error('Student not found');
      setStudentData(student);

      const studentAllocations = allocationsRes.data
        .filter(allocation => allocation?.student?.regNo === authSession.userId);

      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];

      const todayExamAllocation = studentAllocations.find(allocation => {
        const examDate = new Date(allocation.exam.date).toISOString().split('T')[0];
        return examDate === todayStr;
      });

      if (todayExamAllocation) {
        const invigilator = facultyAllocationsRes.data.find(fa =>
          fa.exam._id === todayExamAllocation.exam._id &&
          fa.room._id === todayExamAllocation.room._id
        );
        setTodayExam({ ...todayExamAllocation, invigilator: invigilator || null });
      }

      const upcoming = studentAllocations
        .filter(allocation => new Date(allocation.exam.date) > today)
        .sort((a, b) => new Date(a.exam.date) - new Date(b.exam.date))
        .slice(0, 5)
        .map(allocation => {
          const invigilator = facultyAllocationsRes.data.find(fa =>
            fa.exam._id === allocation.exam._id &&
            fa.room._id === allocation.room._id
          );
          return { ...allocation, invigilator: invigilator || null };
        });

      setUpcomingExams(upcoming);

    } catch (error) {
      console.error('Error fetching student data:', error);
      Alert.alert('Error', 'Failed to load student data. Please try again later.');

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchStudentData();
  };

  const getTimeUntilExam = (examDate, examTime) => {
    const now = new Date();
    const exam = new Date(examDate);

    if (examTime === 'FN') {
      exam.setHours(9, 0, 0, 0);
    } else {
      exam.setHours(14, 0, 0, 0);
    }

    const timeDiff = exam - now;
    if (timeDiff <= 0) return 'Exam in progress or completed';

    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ${hours} hour${hours > 1 ? 's' : ''}`;
    else if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
    else return 'Less than an hour';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="refresh-outline" size={50} color="#6366f1" />
        <Text style={styles.loadingText}>Loading your dashboard...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar   backgroundColor="black" />
    <LinearGradient colors={['#667eea', '#764ba2']} style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        <Header authSession={authSession} studentData={studentData} logout={handleLogout}/>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
        <MotivationalQuote quote={motivationalQuote} />

        {todayExam ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Today's Exam</Text>
            <ExamCard
              exam={todayExam}
              isToday={true}
              formatDate={formatDate}
              getTimeUntilExam={getTimeUntilExam}
            />
          </View>
        ) : (
          <NoExamToday />
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Exams</Text>
          {upcomingExams.length > 0 ? (
            upcomingExams.map((exam, index) => (
              <ExamCard
                key={index}
                exam={exam}
                formatDate={formatDate}
                getTimeUntilExam={getTimeUntilExam}
              />
            ))
          ) : (
            <NoUpcomingExams />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Study Tips</Text>
          <StudyTips />
        </View>
      </ScrollView>
    </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { padding: 16 },
  scrollContent: { paddingBottom: 40 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#333',
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
});

export default StudentDashboard;
