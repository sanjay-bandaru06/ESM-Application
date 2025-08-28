import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, ScrollView, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { login } from '../../services/api';

const Login = () => {
  const [role, setRole] = useState('student');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigation = useNavigation();
  const { login: authLogin } = useAuth();

  const roles = ['student', 'invigilator'];

  const icons = {
    student: 'graduation-cap',
    invigilator: 'user-secret',
  };

  const roleTitles = {
    student: 'Student',
    invigilator: 'Invigilator',
  };

  const handleLogin = async () => {
    if (!userId || !password) {
      Alert.alert('Error', 'Please enter both fields');
      return;
    }

    try {
      const response = await login(role, userId, password);

      if (response.success) {
        const userData = {
          role,
          userId,
          name: response.user.name,
          token: response.token || null,
        };

        authLogin(userData);
        Alert.alert('Success', 'Login successful!', [
          {
            text: 'OK',
            onPress: () => {
              switch (role) {
                case 'student':
                  navigation.navigate('StudentDashboard');
                  break;
                case 'invigilator':
                  navigation.navigate('InvigilatorDashboard');
                  break;
                default:
                  navigation.navigate('StudentDashboard');
              }
            },
          },
        ]);
      } else {
        Alert.alert('Error', response.msg || 'Login failed');
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Login failed. Please try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Image source={require('../../assets/aditya-university.webp')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.appName}>Exam Management System</Text>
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
                setPassword('');
              }}
            >
              <Icon name={icons[r]} size={20} color={role === r ? '#fff' : '#3498db'} style={styles.roleIcon} />
              <Text style={[styles.roleText, role === r && styles.activeRoleText]}>{roleTitles[r]}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.form}>
          <Icon name={icons[role]} size={40} color="#3498db" style={styles.userIcon} />

          <Text style={styles.welcomeText}>Welcome {roleTitles[role]}</Text>
          <Text style={styles.loginText}>Login to continue</Text>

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
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity style={styles.togglePassword} onPress={() => setShowPassword(!showPassword)}>
                <Icon name={showPassword ? 'eye-slash' : 'eye'} size={20} color="#95a5a6" />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin} activeOpacity={0.8}>
            <Text style={styles.loginButtonText}>Sign In</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.forgotPassword} onPress={() => navigation.navigate('ChangePassword')}>
            <Text style={styles.forgotPasswordText}>Change Password?</Text>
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
  },
  loginText: {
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
  loginButton: {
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
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  forgotPassword: {
    marginTop: 20,
    alignItems: 'center',
  },
  forgotPasswordText: {
    color: '#3498db',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default Login;





