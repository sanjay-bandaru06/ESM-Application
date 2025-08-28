import { useState } from 'react';
import {Alert} from 'react-native';
const API_BASE_URL = 'https://esm-backend-p334.onrender.com';

export const useMalpracticeActions = (invigilatorData, setInvigilatorData, user) => 
 {
  const [malpracticeModal, setMalpracticeModal] = useState({
    show: false,
    student: null,
  });
  const [malpracticeDescription, setMalpracticeDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const handleMalpracticeReport = async () => {
    if (!malpracticeModal.student || !malpracticeDescription.trim()) {
      Alert.alert('Error', 'Please provide a description for the malpractice report');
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
          facultyId: user.userId,
          facultyName: user.name,
        }),
      });

      if (!response.ok) throw new Error('Failed to report malpractice');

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
      Alert.alert('Success', 'Malpractice reported successfully');
    } catch (error) {
      console.error('Error reporting malpractice:', error);
      Alert.alert('Error', 'Error reporting malpractice: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return {
    malpracticeModal,
    malpracticeDescription,
    saving,
    setMalpracticeModal,
    setMalpracticeDescription,
    handleMalpracticeReport,
  };
};