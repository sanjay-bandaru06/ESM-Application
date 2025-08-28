// import { useState, useEffect } from 'react';

// const API_BASE_URL = 'https://esm-backend-p334.onrender.com';

// export const useInvigilatorData = (userId, selectedDate, selectedTime) => {
//   const [invigilatorData, setInvigilatorData] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [upcomingExams, setUpcomingExams] = useState([]);
//   const [facultyStats, setFacultyStats] = useState({});
//   const [recentActivity, setRecentActivity] = useState([]);

//   const fetchInvigilatorData = async () => {
//     if (!userId) return;

//     try {
//       setLoading(true);
//       setError(null);

//       const response = await fetch(
//         `${API_BASE_URL}/api/attendance/invigilator/${userId}?date=${selectedDate}&time=${selectedTime}`
//       );

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();
//       setInvigilatorData(data);
//     } catch (error) {
//       console.error('Error fetching invigilator data:', error);
//       setError(error.message || 'Error fetching data');
//       setInvigilatorData(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchUpcomingExams = async () => {
//     if (!userId) return;

//     try {
//       const [allocationsRes, examsRes] = await Promise.all([
//         fetch(`${API_BASE_URL}/api/faculty-allocations`),
//         fetch(`${API_BASE_URL}/api/exam-schedules`),
//       ]);

//       const allocationsData = await allocationsRes.json();
//       const examsData = await examsRes.json();

//       const facultyAllocations = allocationsData.filter(
//         (allocation) => allocation.facultyId === userId
//       );

//       const today = new Date();
//       const upcoming = facultyAllocations
//         .filter((allocation) => new Date(allocation.exam.date) > today)
//         .sort((a, b) => new Date(a.exam.date) - new Date(b.exam.date))
//         .slice(0, 5);

//       setUpcomingExams(upcoming);
//     } catch (error) {
//       console.error('Error fetching upcoming exams:', error);
//     }
//   };

//   // Add useEffect to fetch data when dependencies change
//   useEffect(() => {
//     fetchInvigilatorData();
//     fetchUpcomingExams();
//     // You can add more fetches here if you have more data to load
//     // fetchFacultyStats();
//     // fetchRecentActivity();
//     // eslint-disable-next-line
//   }, [userId, selectedDate, selectedTime]);

//   // Return all the state you want to use in your component
//   return {
//     invigilatorData,
//     loading,
//     error,
//     upcomingExams,
//     facultyStats,
//     recentActivity,
//     refetch: fetchInvigilatorData, // Optional: expose refetch function
//   };
// };



import { useState, useEffect } from 'react';

const API_BASE_URL = 'https://esm-backend-p334.onrender.com';

export const useInvigilatorData = (userId, selectedDate, selectedTime) => {
  const [invigilatorData, setInvigilatorData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [facultyStats, setFacultyStats] = useState({});
  const [recentActivity, setRecentActivity] = useState([]);

  const fetchInvigilatorData = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${API_BASE_URL}/api/attendance/invigilator/${userId}?date=${selectedDate}&time=${selectedTime}`
      );

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();
      setInvigilatorData(data);
    } catch (error) {
      console.error('Error fetching invigilator data:', error);
      setError(error.message || 'Error fetching data');
      setInvigilatorData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchUpcomingExams = async () => {
    if (!userId) return;

    try {
      const [allocationsRes, examsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/faculty-allocations`),
        fetch(`${API_BASE_URL}/api/exam-schedules`),
      ]);

      const allocationsData = await allocationsRes.json();
      const examsData = await examsRes.json();

      const facultyAllocations = allocationsData.filter(
        (allocation) => allocation.facultyId === userId
      );

      const today = new Date();
      const upcoming = facultyAllocations
        .filter((allocation) => new Date(allocation.exam.date) > today)
        .sort((a, b) => new Date(a.exam.date) - new Date(b.exam.date))
        .slice(0, 5);

      setUpcomingExams(upcoming);
    } catch (error) {
      console.error('Error fetching upcoming exams:', error);
    }
  };

  const fetchFacultyStats = async () => {
    if (!userId) return;

    try {
      const [allocationsRes, attendanceRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/faculty-allocations`),
        fetch(`${API_BASE_URL}/api/attendance/report/${userId}`),
      ]);

      const allocationsData = await allocationsRes.json();
      const attendanceData = await attendanceRes.json();

      const facultyAllocations = allocationsData.filter(
        (allocation) => allocation.facultyId === userId
      );

      const today = new Date();
      const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

      const stats = {
        totalExamsAssigned: facultyAllocations.length,
        examsThisMonth: facultyAllocations.filter(
          (allocation) => new Date(allocation.exam.date) >= thisMonth
        ).length,
        completedExams: facultyAllocations.filter(
          (allocation) => new Date(allocation.exam.date) < today
        ).length,
        upcomingExams: facultyAllocations.filter(
          (allocation) => new Date(allocation.exam.date) > today
        ).length,
        totalStudentsSupervised: attendanceData.length,
        averageAttendance:
          attendanceData.length > 0
            ? Math.round(
                (attendanceData.filter((record) => record.status === 'present').length /
                  attendanceData.length) *
                  100
              )
            : 0,
      };

      setFacultyStats(stats);

      const activities = [
        {
          type: 'exam',
          message: `Supervised ${stats.completedExams} exams this semester`,
          time: '2 days ago',
          icon: 'Award',
        },
        {
          type: 'attendance',
          message: `Maintained ${stats.averageAttendance}% average attendance`,
          time: '1 week ago',
          icon: 'TrendingUp',
        },
        {
          type: 'assignment',
          message: `Assigned to ${stats.totalExamsAssigned} examination duties`,
          time: '2 weeks ago',
          icon: 'Target',
        },
      ];

      setRecentActivity(activities);
    } catch (error) {
      console.error('Error fetching faculty stats:', error);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchInvigilatorData();
      fetchUpcomingExams();
      fetchFacultyStats();
    } else {
      setError('Faculty ID not found. Please login again.');
      setLoading(false);
    }
  }, [userId, selectedDate, selectedTime]);

  return {
    invigilatorData,
    loading,
    error,
    upcomingExams,
    facultyStats,
    recentActivity,
    fetchInvigilatorData,
  };
};