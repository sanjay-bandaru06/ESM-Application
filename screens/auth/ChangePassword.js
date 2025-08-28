import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, ScrollView, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';
// import { useToast } from '../../contexts/ToastContext';
// import { useToast } from '../../components/Toast';
import { changePassword } from '../../services/api';

const ChangePassword = () => {
  const [role, setRole] = useState('student');
  const [userId, setUserId] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigation = useNavigation();
  

  const roles = ['student', 'invigilator'];

  const icons = {
    student: 'graduation-cap',
    invigilator: 'user-secret',
  };

  const roleTitles = {
    student: 'Student',
    invigilator: 'Invigilator'
  };

  const handleChangePassword = async () => {
if (!userId || !currentPassword || !newPassword || !confirmPassword) {
  Alert.alert('Error', 'Please fill all fields');
  return;
}

if (newPassword !== confirmPassword) {
  Alert.alert('Error', 'New passwords do not match');
  return;
}

if (newPassword === currentPassword) {
  Alert.alert('Error', 'New password must be different from current password');
  return;
}

try {
  const response = await changePassword(role, userId, currentPassword, newPassword);

  if (response.success) {
    Alert.alert('Success', 'Password changed successfully!', [
      {
        text: 'OK',
        onPress: () => navigation.navigate('Login'),
      },
    ]);
  } else {
    Alert.alert('Error', response.msg || 'Failed to change password');
  }
} catch (error) {
  Alert.alert('Error', error.message || 'Something went wrong. Please try again.');
}
  };
  const togglePasswordVisibility = (field) => {
    switch (field) {
      case 'current':
        setShowCurrentPassword(!showCurrentPassword);
        break;
      case 'new':
        setShowNewPassword(!showNewPassword);
        break;
      case 'confirm':
        setShowConfirmPassword(!showConfirmPassword);
        break;
      default:
        break;
    }
  };

  return (
    <ScrollView 
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Image 
          source={require('../../assets/aditya-university.webp')} 
          style={styles.logo} 
          resizeMode="contain"
        />
        <Text style={styles.appName}>Password Management</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.roleSelector}>
          {roles.map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.roleTab, role === r && styles.activeRoleTab]}
              onPress={() => {
                setRole(r);
                setUserId('');
              }}
            >
              <Icon 
                name={icons[r]} 
                size={18} 
                color={role === r ? '#fff' : '#3498db'} 
                style={styles.roleIcon}
              />
              <Text style={[styles.roleText, role === r && styles.activeRoleText]}>
                {roleTitles[r]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.form}>
          <Icon 
            name={icons[role]} 
            size={40} 
            color="#3498db" 
            style={styles.userIcon} 
          />
          
          {/* <Text style={styles.welcomeText}>Change Password{roleTitles[role]} </Text> */}
          <Text style={styles.welcomeText}>Change Password - {roleTitles[role]}</Text>

          <Text style={styles.subText}>Enter your credentials to update password</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>User ID</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your user ID"
              value={userId}
              onChangeText={setUserId}
              autoCapitalize="none"
              keyboardType="default"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Current Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.input}
                placeholder="Enter current password"
                secureTextEntry={!showCurrentPassword}
                value={currentPassword}
                onChangeText={setCurrentPassword}
              />
              <TouchableOpacity
                style={styles.togglePassword}
                onPress={() => togglePasswordVisibility('current')}
              >
                <Icon 
                  name={showCurrentPassword ? 'eye-slash' : 'eye'} 
                  size={20} 
                  color="#95a5a6" 
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>New Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.input}
                placeholder="Enter new password"
                secureTextEntry={!showNewPassword}
                value={newPassword}
                onChangeText={setNewPassword}
              />
              <TouchableOpacity
                style={styles.togglePassword}
                onPress={() => togglePasswordVisibility('new')}
              >
                <Icon 
                  name={showNewPassword ? 'eye-slash' : 'eye'} 
                  size={20} 
                  color="#95a5a6" 
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Confirm New Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.input}
                placeholder="Confirm new password"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <TouchableOpacity
                style={styles.togglePassword}
                onPress={() => togglePasswordVisibility('confirm')}
              >
                <Icon 
                  name={showConfirmPassword ? 'eye-slash' : 'eye'} 
                  size={20} 
                  color="#95a5a6" 
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.updateButton} 
            onPress={handleChangePassword}
            activeOpacity={0.8}
          >
            <Text style={styles.updateButtonText}>Update Password</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.replace('Login')}
          >
            <Icon name="arrow-left" size={16} color="#3498db" />
            <Text style={styles.backButtonText}>Back to Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 15,
  },
  appName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2c3e50',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    overflow: 'hidden',
  },
  roleSelector: {
    flexDirection: 'row',
    backgroundColor: '#e8f4fd',
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    backgroundColor: 'transparent',
  },
  activeRoleTab: {
    backgroundColor: '#3498db',
  },
  roleIcon: {
    marginRight: 8,
  },
  roleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3498db',
  },
  activeRoleText: {
    color: '#fff',
  },
  form: {
    padding: 25,
  },
  userIcon: {
    alignSelf: 'center',
    marginBottom: 15,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 5,
    textDecorationLine : 'none'
  },
  subText: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 25,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#34495e',
    marginBottom: 8,
    marginLeft: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e6ed',
    borderRadius: 10,
    padding: 15,
    backgroundColor: '#f8fafc',
    fontSize: 16,
    color: '#2c3e50',
  },
  passwordContainer: {
    position: 'relative',
  },
  togglePassword: {
    position: 'absolute',
    right: 15,
    top: 15,
  },
  updateButton: {
    backgroundColor: '#3498db',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#2980b9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  updateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    padding: 10,
  },
  backButtonText: {
    color: '#3498db',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ChangePassword;