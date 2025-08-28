import React, { useState, useEffect, useContext } from 'react';
import { LogOut } from 'lucide-react-native'; 
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  StyleSheet,
  Dimensions,
  StatusBar,
  RefreshControl,
  Platform,
  SafeAreaView,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Users,
  Building2,
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Shield,
  BookOpen,
  Eye,
  FileText,
  Info,
  TrendingUp,
  Award,
  Target,
  ChevronRight,
  Bell,
  Activity,
  ArrowLeft,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Calendar } from 'react-native-calendars';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const InvigilatorDashboard = ({logout}) => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [invigilatorData, setInvigilatorData] = useState(null);
  const [attendanceChanges, setAttendanceChanges] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [facultyStats, setFacultyStats] = useState({});
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [malpracticeModal, setMalpracticeModal] = useState({ show: false, student: null });
  const [malpracticeDescription, setMalpracticeDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [authSession, setAuthSession] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);
  
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedTime, setSelectedTime] = useState(
    new Date().getHours() < 14 ? 'FN' : 'AN'
  );

  const API_BASE_URL = 'https://esm-backend-p334.onrender.com';

  useEffect(() => {
    loadAuthSession();
  }, []);

  useEffect(() => {
    if (authSession?.userId) {
      const fetchAllData = async () => {
        try {
          await fetchInvigilatorData();
          await fetchUpcomingExams();
          await fetchFacultyStats();
        } catch (err) {
          console.error('❌ Error fetching data:', err);
        }
      };
      fetchAllData();
    }
  }, [authSession, selectedDate, selectedTime]);

  const loadAuthSession = async () => {
    try {
      const authData = await AsyncStorage.getItem('authSession');
      if (authData) {
        setAuthSession(JSON.parse(authData));
        console.log('Auth session loaded:', JSON.parse(authData));
      }
    } catch (error) {
      console.error('Error loading auth session:', error);
    }
  };

  const getUserId = () => {
    return authSession?.userId || authSession?.facultyId || authSession?.invigilatorId;
  };

  const fetchInvigilatorData = async () => {
    const userId = authSession?.userId;
    if (!userId) {
      setError('Faculty ID not found. Please login again.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await fetch(
        `${API_BASE_URL}/api/attendance/invigilator/${userId}?date=${selectedDate}&time=${selectedTime}`
      );
      const data = await response.json();
      setInvigilatorData(data);
      setAttendanceChanges({});
    } catch (error) {
      setError(error.message || 'Error fetching data');
      setInvigilatorData(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchUpcomingExams = async () => {
    try {
      const userId = getUserId();
      if (!userId) {
        console.warn('No user ID found in authSession');
        return;
      }

      const [allocationsRes, examsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/faculty-allocations`),
        fetch(`${API_BASE_URL}/api/exam-schedules`)
      ]);

      if (!allocationsRes.ok || !examsRes.ok) {
        throw new Error('Failed to fetch exam data');
      }

      const [allocationsData, examsData] = await Promise.all([
        allocationsRes.json(),
        examsRes.json()
      ]);

      const invigilatorAllocations = allocationsData.filter(allocation =>
        allocation.facultyId === userId || allocation.invigilatorId === userId
      );

      const now = new Date();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const currentHour = now.getHours();
      const currentSession = currentHour < 12 ? 'FN' : 'AN';

      const upcoming = invigilatorAllocations
        .map(allocation => {
          const examDate = new Date(allocation.exam.date);
          return {
            ...allocation,
            exam: {
              ...allocation.exam,
              date: examDate,
              dateString: allocation.exam.date
            }
          };
        })
        .filter(allocation => {
          const examDate = new Date(allocation.exam.date);
          examDate.setHours(0, 0, 0, 0);

          if (examDate > today) return true;

          if (examDate.getTime() === today.getTime()) {
            return currentSession === 'FN' && allocation.exam.session === 'AN';
          }

          return false;
        })
        .sort((a, b) => a.exam.date - b.exam.date)
        .slice(0, 5);

      setUpcomingExams(upcoming);
    } catch (error) {
      console.error('Exam fetch error:', error);
      setError('Failed to load upcoming exams');
      setUpcomingExams([]);
    }
  };

  const fetchFacultyStats = async () => {
    const facultyId = authSession?.userId || authSession?.facultyId || authSession?.invigilatorId;
    try {
      if (!facultyId) {
        console.warn('Faculty ID is missing');
        return;
      }

      const [allocationsRes, attendanceRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/faculty-allocations`),
        axios.get(`${API_BASE_URL}/api/attendance/report/${facultyId}`)
      ]);

      const allocationsData = allocationsRes.data || [];
      const attendanceData = attendanceRes.data || [];

      const facultyAllocations = allocationsData.filter(
        allocation => allocation.facultyId === facultyId
      );

      const today = new Date();
      const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

      const totalExamsAssigned = facultyAllocations.length;
      const examsThisMonth = facultyAllocations.filter(
        allocation => new Date(allocation.exam.date) >= thisMonth
      ).length;

      const completedExams = facultyAllocations.filter(
        allocation => new Date(allocation.exam.date) < today
      ).length;

      const upcomingExams = facultyAllocations.filter(
        allocation => new Date(allocation.exam.date) > today
      ).length;

      const totalStudentsSupervised = attendanceData.length;
      const presentCount = attendanceData.filter(record => record.status === 'present').length;
      const averageAttendance = totalStudentsSupervised > 0
        ? Math.round((presentCount / totalStudentsSupervised) * 100)
        : 0;

      const stats = {
        totalExamsAssigned,
        examsThisMonth,
        completedExams,
        upcomingExams,
        totalStudentsSupervised,
        averageAttendance,
      };

      setFacultyStats(stats);

      const activities = [
        {
          type: 'exam',
          message: `Supervised ${stats.completedExams} exams this semester`,
          time: '2 days ago',
          icon: Award,
        },
        {
          type: 'attendance',
          message: `Maintained ${stats.averageAttendance}% average attendance`,
          time: '1 week ago',
          icon: TrendingUp,
        },
        {
          type: 'assignment',
          message: `Assigned to ${stats.totalExamsAssigned} examination duties`,
          time: '2 weeks ago',
          icon: Target,
        },
      ];

      setRecentActivity(activities);
    } catch (error) {
      console.error('Error fetching faculty stats:', error.message);
      setFacultyStats({
        totalExamsAssigned: 0,
        examsThisMonth: 0,
        completedExams: 0,
        upcomingExams: 0,
        totalStudentsSupervised: 0,
        averageAttendance: 0,
      });
    }
  };

  const saveAttendance = async (studentId, status) => {
    if (!invigilatorData) return;
    const userId = getUserId();
    if (!userId) return;

    try {
      setSaving(true);
      const response = await fetch(`${API_BASE_URL}/api/attendance/mark-attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: studentId,
          examId: invigilatorData.examInfo._id,
          roomId: invigilatorData.roomInfo._id,
          status: status,
          facultyId: userId,
          facultyName: authSession?.name || 'Unknown',
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to save attendance');
      }
      
      // Update local state to reflect the change
      setInvigilatorData(prev => ({
        ...prev,
        students: prev.students.map(student => 
          student.student._id === studentId 
            ? { ...student, attendance: { ...student.attendance, status } }
            : student
        ),
        summary: {
          ...prev.summary,
          presentCount: status === 'present' 
            ? prev.summary.presentCount + 1 
            : prev.summary.presentCount - 1,
          absentCount: status === 'absent'
            ? prev.summary.absentCount + 1
            : prev.summary.absentCount - 1
        }
      }));
      
    } catch (error) {
      console.error('Error saving attendance:', error);
      Alert.alert('Error saving attendance: ' + error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleMalpracticeReport = async () => {
    if (!malpracticeModal.student || !malpracticeDescription.trim()) {
      Alert.alert('Please provide a description for the malpractice report', 'error');
      return;
    }

    try {
      setSaving(true);
      const response = await fetch(`${API_BASE_URL}/api/attendance/report-malpractice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: malpracticeModal.student._id,
          examId: invigilatorData.examInfo._id,
          roomId: invigilatorData.roomInfo._id,
          description: malpracticeDescription,
          facultyId: authSession?.userId,
          facultyName: authSession?.name,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to report malpractice');
      }

      setInvigilatorData((prev) => ({
        ...prev,
        students: prev.students.map((student) =>
          student.student._id === malpracticeModal.student._id
            ? {
                ...student,
                attendance: {
                  ...student.attendance,
                  malpractice: {
                    reported: true,
                    description: malpracticeDescription,
                  },
                },
              }
            : student
        ),
        summary: {
          ...prev.summary,
          malpracticeCount: prev.summary.malpracticeCount + 1,
        },
      }));

      setMalpracticeModal({ show: false, student: null });
      setMalpracticeDescription('');
      Alert.alert('Malpractice reported successfully', 'success');
    } catch (error) {
      console.error('Error reporting malpractice:', error);
      Alert.alert('Error reporting malpractice: ' + error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAttendanceChange = (studentId, newStatus) => {
    setAttendanceChanges((prev) => ({
      ...prev,
      [studentId]: newStatus,
    }));
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigation.navigate('Login');
    } catch (error) {
      console.error('Error logging out:', error);
      Alert.alert('Error logging out', 'error');
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchInvigilatorData();
  };

  const handleDateSelect = (day) => {
    setSelectedDate(day.dateString);
    setShowCalendar(false);
  };

  const renderStatCard = (title, value, subtitle, icon, colors) => (
    <LinearGradient colors={colors} style={styles.statCard}>
      <View style={styles.statCardContent}>
        <View style={styles.statCardLeft}>
          <Text style={styles.statTitle}>{title}</Text>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.statSubtitle}>{subtitle}</Text>
        </View>
        <View style={styles.statIconContainer}>
          {React.createElement(icon, {
            size: 32,
            color: 'rgba(255,255,255,0.8)',
          })}
        </View>
      </View>
    </LinearGradient>
  );

  const renderUpcomingExam = (exam, index) => (
    <LinearGradient
      key={index}
      colors={['#f8fafc', '#e2e8f0']}
      style={styles.examCard}
    >
      <View style={styles.examCardContent}>
        <View style={styles.examCardLeft}>
          <Text style={styles.examSubject}>{exam.exam.subject}</Text>
          <Text style={styles.examDetails}>
            {exam.exam.subjectCode} - {exam.exam.department}
          </Text>
          <View style={styles.examMeta}>
            <View style={styles.examMetaItem}>
              <CalendarIcon size={12} color="#6b7280" />
              <Text style={styles.examMetaText}>
                {new Date(exam.exam.date).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.examMetaItem}>
              <Clock size={12} color="#6b7280" />
              <Text style={styles.examMetaText}>{exam.exam.time}</Text>
            </View>
            <View style={styles.examMetaItem}>
              <Building2 size={12} color="#6b7280" />
            </View>
          </View>
        </View>
        <ChevronRight size={20} color="#9ca3af" />
      </View>
    </LinearGradient>
  );

  const renderActivity = (activity, index) => (
    <View key={index} style={styles.activityItem}>
      <View style={styles.activityIconContainer}>
        {React.createElement(activity.icon, {
          size: 16,
          color: '#6b7280',
        })}
      </View>
      <View style={styles.activityContent}>
        <Text style={styles.activityMessage}>{activity.message}</Text>
        <Text style={styles.activityTime}>{activity.time}</Text>
      </View>
    </View>
  );

  const renderSeatCard = (studentData) => {
    const student = studentData.student;
    const attendance = studentData.attendance;
    const hasMalpractice = attendance.malpractice?.reported;
    const hasChanges = attendanceChanges[student._id] !== undefined;
    const currentStatus = hasChanges
      ? attendanceChanges[student._id]
      : attendance.status;

    return (
      <View
        key={student._id}
        style={[
          styles.seatCard,
          hasMalpractice
            ? styles.seatCardMalpractice
            : currentStatus === 'absent'
            ? styles.seatCardAbsent
            : styles.seatCardPresent,
          hasChanges && styles.seatCardChanged,
        ]}
      >
        {hasMalpractice && (
          <View style={styles.malpracticeIndicator}>
            <Shield size={12} color="#fff" />
          </View>
        )}

        <View style={styles.seatNumber}>
          <Text style={styles.seatNumberText}>{studentData.seatNumber}</Text>
        </View>

        <Text style={styles.studentRegNo}>{student.regNo}</Text>
        <Text style={styles.studentName} numberOfLines={2}>
          {student.name}
        </Text>

        <View style={styles.seatControls}>
          <TouchableOpacity
            onPress={() => {
              const newStatus = currentStatus === 'absent' ? 'present' : 'absent';
              handleAttendanceChange(student._id, newStatus);
              saveAttendance(student._id, newStatus);
            }}
            style={[
              styles.attendanceButton,
              currentStatus === 'absent'
                ? styles.attendanceButtonAbsent
                : styles.attendanceButtonPresent,
            ]}
          >
            {currentStatus === 'absent' ? (
              <XCircle size={12} color="#fff" />
            ) : (
              <CheckCircle2 size={12} color="#fff" />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMalpracticeModal({ show: true, student })}
            style={[
              styles.malpracticeButton,
              hasMalpractice && styles.malpracticeButtonReported,
            ]}
          >
            <AlertTriangle size={12} color={hasMalpractice ? '#fff' : '#6b7280'} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderSeatingArrangement = () => {
    if (!invigilatorData || !invigilatorData.students.length) return null;

    const sortedStudents = [...invigilatorData.students].sort((a, b) => {
      const letterA = a.seatNumber.match(/[A-Za-z]+/)[0];
      const numA = parseInt(a.seatNumber.match(/\d+/)[0]);
      const letterB = b.seatNumber.match(/[A-Za-z]+/)[0];
      const numB = parseInt(b.seatNumber.match(/\d+/)[0]);

      if (letterA !== letterB) {
        return letterA.localeCompare(letterB);
      }
      return numA - numB;
    });

    const maxSeatsPerRow = 4;
    const rows = [];

    for (let i = 0; i < sortedStudents.length; i += maxSeatsPerRow) {
      rows.push(sortedStudents.slice(i, i + maxSeatsPerRow));
    }

    return (
      <View style={styles.seatingContainer}>
        <LinearGradient
          colors={['#374151', '#1f2937']}
          style={styles.blackboard}
        >
          <BookOpen size={24} color="#fff" />
          <Text style={styles.blackboardText}>BLACKBOARD</Text>
        </LinearGradient>

        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.seatRow}>
            {row.map((studentData) => renderSeatCard(studentData))}
          </View>
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
        <View style={styles.loadingContent}>
          <RefreshCw size={48} color="#4f46e5" />
          <Text style={styles.loadingTitle}>Loading invigilator data...</Text>
          <Text style={styles.loadingSubtitle}>
            Please wait while we fetch your information
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
        <View style={styles.errorContent}>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <LogOut size={20} color="#4f46e5" />
          </TouchableOpacity>
          <Text style={styles.errorTitle}>No Assignment Found</Text>
          <Text style={styles.errorMessage}>{error}</Text>

          <View style={styles.searchCriteria}>
            <Text style={styles.searchTitle}>Search Criteria</Text>
            <View style={styles.criteriaGrid}>
              <View style={styles.criteriaItem}>
                <Text style={styles.criteriaLabel}>Faculty ID</Text>
                <Text style={styles.criteriaValue}>{authSession?.userId}</Text>
              </View>
              <View style={styles.criteriaItem}>
                <Text style={styles.criteriaLabel}>Date</Text>
                <Text style={styles.criteriaValue}>
                  {new Date(selectedDate).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.criteriaItem}>
                <Text style={styles.criteriaLabel}>Time</Text>
                <Text style={styles.criteriaValue}>{selectedTime}</Text>
              </View>
            </View>
          </View>

          <View style={styles.errorActions}>
            <TouchableOpacity
              onPress={fetchInvigilatorData}
              style={[styles.actionButton, styles.retryButton]}
            >
              <RefreshCw size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleLogout}
              style={[styles.actionButton, styles.logoutButton]}
            >
              <XCircle size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <LinearGradient colors={['#ffffff', '#f8fafc']} style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <Text style={styles.welcomeText}>
                Welcome back, {authSession?.name}! 👋
              </Text>
              <Text style={styles.dashboardTitle}>Invigilator Dashboard</Text>
              <View style={styles.headerMeta}>
                <View style={styles.metaItem}>
                  <CalendarIcon size={16} color="#6b7280" />
                  <Text style={styles.metaText}>
                    {new Date().toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Clock size={16} color="#6b7280" />
                  <Text style={styles.metaText}>
                    {new Date().toLocaleTimeString()}
                  </Text>
                </View>
              </View>
            </View>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
              <XCircle size={20} color="#ef4444" />
            </TouchableOpacity>
          </View>

          {/* Date and Time Selection */}
          <View style={styles.selectionContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Select Date</Text>
              <TouchableOpacity
                style={styles.datePickerButton}
                onPress={() => setShowCalendar(true)}
              >
                <Text style={styles.datePickerText}>
                  {new Date(selectedDate).toLocaleDateString()}
                </Text>
                <CalendarIcon size={20} color="#4f46e5" />
              </TouchableOpacity>
              {showCalendar && (
                <Modal
                  transparent={true}
                  animationType="slide"
                  visible={showCalendar}
                  onRequestClose={() => setShowCalendar(false)}
                >
                  <View style={styles.calendarModal}>
                    <View style={styles.calendarContainer}>
                      <Calendar
                        current={selectedDate}
                        onDayPress={handleDateSelect}
                        markedDates={{
                          [selectedDate]: {selected: true, selectedColor: '#4f46e5'}
                        }}
                        theme={{
                          backgroundColor: '#ffffff',
                          calendarBackground: '#ffffff',
                          textSectionTitleColor: '#6b7280',
                          selectedDayBackgroundColor: '#4f46e5',
                          selectedDayTextColor: '#ffffff',
                          todayTextColor: '#4f46e5',
                          dayTextColor: '#1f2937',
                          textDisabledColor: '#d1d5db',
                          dotColor: '#4f46e5',
                          selectedDotColor: '#ffffff',
                          arrowColor: '#4f46e5',
                          monthTextColor: '#1f2937',
                          indicatorColor: '#4f46e5',
                          textDayFontWeight: '400',
                          textMonthFontWeight: 'bold',
                          textDayHeaderFontWeight: '500',
                          textDayFontSize: 14,
                          textMonthFontSize: 16,
                          textDayHeaderFontSize: 14
                        }}
                      />
                      <TouchableOpacity
                        style={styles.calendarCloseButton}
                        onPress={() => setShowCalendar(false)}
                      >
                        <Text style={styles.calendarCloseButtonText}>Close</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Modal>
              )}
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Select Time</Text>
              <TouchableOpacity
                style={styles.picker}
                onPress={() => {
                  Alert.alert(
                    'Select Time',
                    'Choose exam time slot',
                    [
                      { text: 'Forenoon (FN)', onPress: () => setSelectedTime('FN') },
                      { text: 'Afternoon (AN)', onPress: () => setSelectedTime('AN') },
                      { text: 'Cancel', style: 'cancel' },
                    ]
                  );
                }}
              >
                <Text style={styles.pickerText}>
                  {selectedTime === 'FN' ? 'Forenoon (FN)' : 'Afternoon (AN)'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        {/* Faculty Performance Stats */}
        <View style={styles.statsContainer}>
          {renderStatCard(
            'Total Exams',
            facultyStats.totalExamsAssigned || 0,
            'Assigned this semester',
            Award,
            ['#3b82f6', '#1d4ed8']
          )}
          {renderStatCard(
            'Completed',
            facultyStats.completedExams || 0,
            'Exams supervised',
            CheckCircle2,
            ['#10b981', '#059669']
          )}
          {renderStatCard(
            'Attendance Rate',
            `${facultyStats.averageAttendance || 0}%`,
            'Average performance',
            TrendingUp,
            ['#8b5cf6', '#7c3aed']
          )}
          {renderStatCard(
            'Students',
            facultyStats.totalStudentsSupervised || 0,
            'Total supervised',
            Users,
            ['#f59e0b', '#d97706']
          )}
        </View>

        {/* Upcoming Exams and Recent Activity */}
        <View style={styles.sectionsContainer}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <CalendarIcon size={24} color="#4f46e5" />
                <Text style={styles.sectionTitle}>Upcoming Exams</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{upcomingExams.length} scheduled</Text>
              </View>
            </View>

            {upcomingExams.length > 0 ? (
              <View style={styles.examsList}>
                {upcomingExams.map((exam, index) => renderUpcomingExam(exam, index))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <CalendarIcon size={48} color="#d1d5db" />
                <Text style={styles.emptyTitle}>No upcoming exams scheduled</Text>
                <Text style={styles.emptySubtitle}>You're all caught up!</Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Activity size={24} color="#10b981" />
                <Text style={styles.sectionTitle}>Recent Activity</Text>
              </View>
              <Bell size={20} color="#9ca3af" />
            </View>

            <View style={styles.activitiesList}>
              {recentActivity.map((activity, index) => renderActivity(activity, index))}
            </View>
          </View>
        </View>

        {invigilatorData?.roomInfo && (
          <>
            {/* Room and Exam Info */}
            <View style={styles.statsContainer}>
              <View style={styles.infoCard}>
                <View style={styles.infoCardContent}>
                  <View style={styles.infoCardLeft}>
                    <Text style={styles.infoTitle}>Room</Text>
                    <Text style={styles.infoValue}>
                      {invigilatorData.roomInfo ? invigilatorData.roomInfo.room_no : 'N/A'}
                    </Text>
                    <Text style={styles.infoSubtitle}>
                      Block {invigilatorData.roomInfo ? invigilatorData.roomInfo.block :'n/a' } • Floor{' '}
                      {invigilatorData.roomInfo ? invigilatorData.roomInfo.floor_no : 'n/a'}
                    </Text>
                  </View>
                  <View style={styles.infoIconContainer}>
                    <Building2 size={32} color="#3b82f6" />
                  </View>
                </View>
              </View>

              <View style={styles.infoCard}>
                <View style={styles.infoCardContent}>
                  <View style={styles.infoCardLeft}>
                    <Text style={styles.infoTitle}>Students</Text>
                    <Text style={styles.infoValue}>
                      {invigilatorData.summary.totalStudents}
                    </Text>
                    <Text style={styles.infoSubtitle}>Total Assigned</Text>
                  </View>
                  <View style={styles.infoIconContainer}>
                    <Users size={32} color="#10b981" />
                  </View>
                </View>
              </View>

              <View style={styles.infoCard}>
                <View style={styles.infoCardContent}>
                  <View style={styles.infoCardLeft}>
                    <Text style={styles.infoTitle}>Present</Text>
                    <Text style={styles.infoValue}>
                      {invigilatorData.summary.presentCount}
                    </Text>
                    <Text style={styles.infoSubtitle}>
                      Absent: {invigilatorData.summary.absentCount}
                    </Text>
                  </View>
                  <View style={styles.infoIconContainer}>
                    <CheckCircle2 size={32} color="#10b981" />
                  </View>
                </View>
              </View>

              <View style={styles.infoCard}>
                <View style={styles.infoCardContent}>
                  <View style={styles.infoCardLeft}>
                    <Text style={styles.infoTitle}>Malpractice</Text>
                    <Text style={styles.infoValue}>
                      {invigilatorData.summary.malpracticeCount}
                    </Text>
                    <Text style={styles.infoSubtitle}>Cases Reported</Text>
                  </View>
                  <View style={styles.infoIconContainer}>
                    <AlertTriangle size={32} color="#ef4444" />
                  </View>
                </View>
              </View>
            </View>

            {/* Exam Details */}
            <View style={styles.examDetailsCard}>
              <View style={styles.examDetailsHeader}>
                <BookOpen size={24} color="#4f46e5" />
                <Text style={styles.examDetailsTitle}>Current Exam Details</Text>
              </View>

              <View style={styles.examDetailsGrid}>
                <LinearGradient
                  colors={['#dbeafe', '#bfdbfe']}
                  style={styles.examDetailItem}
                >
                  <BookOpen size={24} color="#3b82f6" />
                  <Text style={styles.examDetailLabel}>Subject</Text>
                  <Text style={styles.examDetailValue}>
                    {invigilatorData.examInfo.subject}
                  </Text>
                </LinearGradient>

                <LinearGradient
                  colors={['#f3e8ff', '#e9d5ff']}
                  style={styles.examDetailItem}
                >
                  <FileText size={24} color="#8b5cf6" />
                  <Text style={styles.examDetailLabel}>Code</Text>
                  <Text style={styles.examDetailValue}>
                    {invigilatorData.examInfo.subjectCode}
                  </Text>
                </LinearGradient>

                <LinearGradient
                  colors={['#dcfce7', '#bbf7d0']}
                  style={styles.examDetailItem}
                >
                  <CalendarIcon size={24} color="#10b981" />
                  <Text style={styles.examDetailLabel}>Date</Text>
                  <Text style={styles.examDetailValue}>
                    {new Date(invigilatorData.examInfo.date).toLocaleDateString()}
                  </Text>
                </LinearGradient>

                <LinearGradient
                  colors={['#fed7aa', '#fdba74']}
                  style={styles.examDetailItem}
                >
                  <Clock size={24} color="#f59e0b" />
                  <Text style={styles.examDetailLabel}>Time</Text>
                  <Text style={styles.examDetailValue}>
                    {invigilatorData.examInfo.time}
                  </Text>
                </LinearGradient>
              </View>
            </View>

            {/* Seating Arrangement */}
            <View style={styles.seatingSection}>
              <View style={styles.seatingHeader}>
                <View style={styles.sectionTitleContainer}>
                  <Eye size={24} color="#4f46e5" />
                  <Text style={styles.sectionTitle}>Seating Arrangement</Text>
                </View>
                <View style={styles.legend}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
                    <Text style={styles.legendText}>Present</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
                    <Text style={styles.legendText}>Absent</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <Shield size={16} color="#f59e0b" />
                    <Text style={styles.legendText}>Malpractice</Text>
                  </View>
                </View>
              </View>

              {renderSeatingArrangement()}
            </View>
          </> 
        )}
      </ScrollView>

      {/* Malpractice Modal */}
      <Modal
        visible={malpracticeModal.show}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setMalpracticeModal({ show: false, student: null })
        }
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconContainer}>
                <AlertTriangle size={32} color="#ef4444" />
              </View>
              <Text style={styles.modalTitle}>Report Malpractice</Text>
              <Text style={styles.modalSubtitle}>
                Please provide details about the incident
              </Text>
            </View>

            {malpracticeModal.student && (
              <View style={styles.studentInfo}>
                <Text style={styles.studentInfoName}>
                  {malpracticeModal.student.name}
                </Text>
                <Text style={styles.studentInfoRegNo}>
                  {malpracticeModal.student.regNo}
                </Text>
              </View>
            )}

            <View style={styles.modalInputContainer}>
              <Text style={styles.modalInputLabel}>Description of Malpractice</Text>
              <TextInput
                style={styles.modalTextArea}
                value={malpracticeDescription}
                onChangeText={setMalpracticeDescription}
                placeholder="Describe the malpractice incident in detail..."
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={handleMalpracticeReport}
                disabled={saving || !malpracticeDescription.trim()}
                style={[
                  styles.modalButton,
                  styles.reportButton,
                  (saving || !malpracticeDescription.trim()) &&
                    styles.disabledButton,
                ]}
              >
                <Text style={styles.modalButtonText}>
                  {saving ? 'Reporting...' : 'Report Malpractice'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setMalpracticeModal({ show: false, student: null });
                  setMalpracticeDescription('');
                }}
                disabled={saving}
                style={[styles.modalButton, styles.cancelButton]}
              >
                <Text style={[styles.modalButtonText, styles.cancelButtonText]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 32,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
  },
  loadingSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorContent: {
    backgroundColor: '#fff',
    padding: 32,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    width: '100%',
    maxWidth: 400,
  },
  errorIcon: {
    alignItems: 'center',
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  searchCriteria: {
    backgroundColor: '#f9fafb',
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
  },
  searchTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  criteriaGrid: {
    gap: 16,
  },
  criteriaItem: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
  },
  criteriaLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 4,
  },
  criteriaValue: {
    fontSize: 14,
    color: '#6b7280',
  },
  errorActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 8,
  },
  retryButton: {
    backgroundColor: '#4f46e5',
  },
  logoutButton: {
    backgroundColor: '#6b7280',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    paddingBottom: 16,
    backgroundColor: '#c4f8f4',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    marginTop: 40,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  dashboardTitle: {
    fontSize: 18,
    color: '#6b7280',
    marginBottom: 16,
  },
  headerMeta: {
    flexDirection: 'row',
    gap: 24,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 14,
    color: '#6b7280',
  },
  logoutBtn: {
    padding: 8,
  },
  selectionContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  datePickerButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  datePickerText: {
    fontSize: 16,
    color: '#374151',
  },
  calendarModal: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  calendarContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  calendarCloseButton: {
    marginTop: 20,
    backgroundColor: '#4f46e5',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  calendarCloseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  picker: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pickerText: {
    fontSize: 16,
    color: '#374151',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 16,
  },
  statCard: {
    flex: 1,
    minWidth: (screenWidth - 72) / 2,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  statCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
  },
  statCardLeft: {
    flex: 1,
  },
  statTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  statIconContainer: {
    marginLeft: 16,
  },
  sectionsContainer: {
    flexDirection: 'column',
    paddingHorizontal: 24,
    gap: 16,
    marginBottom: 16,
  },
  section: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  badge: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4f46e5',
  },
  examsList: {
    gap: 16,
  },
  examCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  examCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  examCardLeft: {
    flex: 1,
  },
  examSubject: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  examDetails: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  examMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  examMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  examMetaText: {
    fontSize: 12,
    color: '#6b7280',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 16,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9ca3af',
  },
  activitiesList: {
    gap: 12,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 16,
    gap: 12,
  },
  activityIconContainer: {
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  activityContent: {
    flex: 1,
  },
  activityMessage: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: '#6b7280',
  },
  infoCard: {
    flex: 1,
    minWidth: (screenWidth - 72) / 2,
    backgroundColor: '#fff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  infoCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
  },
  infoCardLeft: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  infoValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginBottom: 4,
  },
  infoSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  infoIconContainer: {
    backgroundColor: '#f0f9ff',
    padding: 12,
    borderRadius: 16,
    marginLeft: 16,
  },
  examDetailsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  examDetailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  examDetailsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  examDetailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  examDetailItem: {
    flex: 1,
    minWidth: (screenWidth - 112) / 2,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    alignItems: 'center',
    gap: 8,
  },
  examDetailLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
  },
  examDetailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
  },
  seatingSection: {
    backgroundColor: '#fff',
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  seatingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
    flexWrap: 'wrap',
    gap: 16,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f9fafb',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  legendDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  legendText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  seatingContainer: {
    gap: 24,
  },
  blackboard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  blackboardText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  seatRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  seatCard: {
    minWidth: (screenWidth - 96) / 4,
    maxWidth: 150,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  seatCardPresent: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  seatCardAbsent: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  seatCardMalpractice: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  seatCardChanged: {
    borderWidth: 3,
    borderColor: '#3b82f6',
  },
  malpracticeIndicator: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  seatNumber: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  seatNumberText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#374151',
  },
  studentRegNo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 4,
  },
  studentName: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 16,
  },
  seatControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  attendanceButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  attendanceButtonPresent: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  attendanceButtonAbsent: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },
  malpracticeButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: '#e5e7eb',
  },
  malpracticeButtonReported: {
    backgroundColor: '#ef4444',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalIconContainer: {
    backgroundColor: '#fef2f2',
    borderRadius: 32,
    padding: 16,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  studentInfo: {
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
  },
  studentInfoName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  studentInfoRegNo: {
    fontSize: 14,
    color: '#6b7280',
  },
  modalInputContainer: {
    marginBottom: 32,
  },
  modalInputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 12,
  },
  modalTextArea: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
    color: '#1f2937',
  },
  modalActions: {
    gap: 16,
  },
  modalButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  reportButton: {
    backgroundColor: '#ef4444',
  },
  cancelButton: {
    backgroundColor: '#e5e7eb',
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  cancelButtonText: {
    color: '#374151',
  },
});

export default InvigilatorDashboard;