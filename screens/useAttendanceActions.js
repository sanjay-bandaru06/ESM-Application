// import { useState } from 'react';
// import { Alert } from 'react-native';

// const useAttendanceActions = (API_BASE_URL, user) => {
//   const [attendanceChanges, setAttendanceChanges] = useState({});
//   const [saving, setSaving] = useState(false);

//   const handleAttendanceChange = (studentId, status) => {
//     setAttendanceChanges((prev) => ({
//       ...prev,
//       [studentId]: status,
//     }));
//   };

//   const saveAttendance = async (studentId, status, invigilatorData, setInvigilatorData) => {
//     if (!invigilatorData) return;

//     try {
//       setSaving(true);

//       const response = await fetch(`${API_BASE_URL}/api/attendance/mark-attendance`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           studentId: studentId,
//           examId: invigilatorData.examInfo._id,
//           roomId: invigilatorData.roomInfo._id,
//           status: status,
//           facultyId: user.userId,
//           facultyName: user.name,
//         }),
//       });

//       if (!response.ok) {
//         throw new Error('Failed to save attendance');
//       }

//       setInvigilatorData((prev) => ({
//         ...prev,
//         students: prev.students.map((student) =>
//           student.student._id === studentId
//             ? { ...student, attendance: { ...student.attendance, status } }
//             : student
//         ),
//         summary: {
//           ...prev.summary,
//           presentCount: prev.students.filter((s) =>
//             s.student._id === studentId
//               ? status === 'present'
//               : s.attendance.status === 'present'
//           ).length,
//           absentCount: prev.students.filter((s) =>
//             s.student._id === studentId
//               ? status === 'absent'
//               : s.attendance.status === 'absent'
//           ).length,
//         },
//       }));

//       setAttendanceChanges((prev) => {
//         const newChanges = { ...prev };
//         delete newChanges[studentId];
//         return newChanges;
//       });

//       Alert.alert('Attendance updated successfully', 'success');
//     } catch (error) {
//       console.error('Error saving attendance:', error);
//       Alert.alert('Error saving attendance: ' + error.message, 'error');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const resetAttendanceChanges = () => {
//     setAttendanceChanges({});
//   };

//   return {
//     attendanceChanges,
//     saving,
//     handleAttendanceChange,
//     saveAttendance,
//     resetAttendanceChanges,
//   };
// };

// export default useAttendanceActions;

import { useState } from 'react';

const API_BASE_URL = 'https://esm-backend-p334.onrender.com';

export const useAttendanceActions = (invigilatorData, user) => {
  const [attendanceChanges, setAttendanceChanges] = useState({});
  const [saving, setSaving] = useState(false);

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceChanges((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const saveAttendance = async (studentId, status) => {
    if (!invigilatorData) return;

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
          facultyId: user.userId,
          facultyName: user.name,
        }),
      });

      if (!response.ok) throw new Error('Failed to save attendance');

      setInvigilatorData((prev) => ({
        ...prev,
        students: prev.students.map((student) =>
          student.student._id === studentId
            ? { ...student, attendance: { ...student.attendance, status } }
            : student
        ),
        summary: {
          ...prev.summary,
          presentCount: prev.students.filter((s) =>
            s.student._id === studentId
              ? status === 'present'
              : s.attendance.status === 'present'
          ).length,
          absentCount: prev.students.filter((s) =>
            s.student._id === studentId
              ? status === 'absent'
              : s.attendance.status === 'absent'
          ).length,
        },
      }));

      setAttendanceChanges((prev) => {
        const newChanges = { ...prev };
        delete newChanges[studentId];
        return newChanges;
      });

      Alert.alert('Success', 'Attendance updated successfully');
    } catch (error) {
      console.error('Error saving attendance:', error);
      Alert.alert('Error', 'Error saving attendance: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return {
    attendanceChanges,
    saving,
    handleAttendanceChange,
    saveAttendance,
  };
};