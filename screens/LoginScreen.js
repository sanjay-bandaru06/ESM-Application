//   import React, { useState } from 'react';
//   import {
//     View,
//     Text,
//     TextInput,
//     TouchableOpacity,
//     StyleSheet,
//     Alert,
//     ScrollView,
//     Dimensions,
//     KeyboardAvoidingView,
//     Platform,
//   } from 'react-native';
//   import axios from 'axios';
//   import { LinearGradient } from 'expo-linear-gradient';
//   import { Ionicons } from '@expo/vector-icons';

//   const { width, height } = Dimensions.get('window');
//   const API_BASE_URL = 'https://esm-backend-p334.onrender.com';

//   const LoginScreen = ({ navigation, onLogin }) => {
//     const [role, setRole] = useState('student');
//     const [userId, setUserId] = useState('');
//     const [password, setPassword] = useState('');
//     const [showPassword, setShowPassword] = useState(false);
//     const [loading, setLoading] = useState(false);

//     const roles = [
//       { key: 'student', label: 'Student', icon: 'school-outline', color: '#6366f1' },
//       { key: 'invigilator', label: 'Invigilator', icon: 'person-outline', color: '#8b5cf6' },
//     ];

//     const handleLogin = async () => {
//       if (!userId || !password) {
//         Alert.alert('Error', 'Please enter both fields.');
//         return;
//       }

//       setLoading(true);
//       try {
//         const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
//           role,
//           userId,
//           password,
//         });

//       if (response.data.success) {
//     const userData = {
//       role,
//       userId,
//       name: response.data.user.name,
//       token: response.data.token || null,
//     };

//     onLogin(userData);
//     if (role === 'invigilator') {
//       navigation.navigate('InvigilatorDashboard');
//     } else {
//       navigation.navigate('StudentDashboard');
//     }

//     Alert.alert('Success', 'Login successful!');
//   }

//         else {
//           Alert.alert('Login Failed', response.data.msg || 'Login failed');
//         }
//       } catch (error) {
//         Alert.alert(
//           'Login Error',
//           error.response?.data?.msg || 'Login failed. Please try again.'
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     const RoleButton = ({ roleItem, isActive, onPress }) => (
//       <TouchableOpacity
//         style={[
//           styles.roleButton,
//           isActive && { backgroundColor: roleItem.color },
//         ]}
//         onPress={onPress}
//       >
//         <Ionicons
//           name={roleItem.icon}
//           size={24}
//           color={isActive ? 'white' : roleItem.color}
//         />
//         {/* <Text
//           style={[
//             styles.roleButtonText,
//             isActive && { color: 'white' },
//             !isActive && { color: roleItem.color },
//           ]}
//         >
//           {roleItem.label}
//         </Text> */}
//         <Text
//   style={[
//     styles.roleButtonText,
//     isActive && { color: 'white' },
//     !isActive && { color: roleItem.color },
//   ]}
// >
//   {roleItem.label}
// </Text>

//       </TouchableOpacity>
//     );

//     return (
//       <KeyboardAvoidingView
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//         style={styles.container}
//       >
//         <LinearGradient colors={['#667eea', '#764ba2']} style={styles.gradient}>
//           <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
//             {/* Logo Section */}
//             <View style={styles.logoSection}>
//               <View style={styles.logoContainer}>
//                 <Ionicons name="school" size={60} color="white" />
//               </View>
//               <Text style={styles.appTitle}>College Management System</Text>
//               <Text style={styles.appSubtitle}>Exam Management Portal</Text>
//             </View>

//             {/* Login Form */}
//             <View style={styles.formContainer}>
//               <View style={styles.roleContainer}>
//                 {roles.map((roleItem) => (
//                   <RoleButton
//                     key={roleItem.key}
//                     roleItem={roleItem}
//                     isActive={role === roleItem.key}
//                     onPress={() => {
//                       setRole(roleItem.key);
//                       setUserId('');
//                       setPassword('');
//                     }}
//                   />
//                 ))}
//               </View>

//               <View style={styles.inputContainer}>
//                 <Text style={styles.loginTitle}>
//                   {role.charAt(0).toUpperCase() + role.slice(1)} Login
//                 </Text>

//                 <View style={styles.inputWrapper}>
//                   <Ionicons name="person-outline" size={20} color="#666" />
//                   <TextInput
//                     style={styles.textInput}
//                     placeholder="User ID"
//                     value={userId}
//                     onChangeText={setUserId}
//                     autoCapitalize="none"
//                     placeholderTextColor="#999"
//                   />
//                 </View>

//                 <View style={styles.inputWrapper}>
//                   <Ionicons name="lock-closed-outline" size={20} color="#666" />
//                   <TextInput
//                     style={[styles.textInput, { flex: 1 }]}
//                     placeholder="Password"
//                     value={password}
//                     onChangeText={setPassword}
//                     secureTextEntry={!showPassword}
//                     placeholderTextColor="#999"
//                   />
//                   <TouchableOpacity
//                     onPress={() => setShowPassword(!showPassword)}
//                     style={styles.eyeButton}
//                   >
//                     <Ionicons
//                       name={showPassword ? 'eye-off-outline' : 'eye-outline'}
//                       size={20}
//                       color="#666"
//                     />
//                   </TouchableOpacity>
//                 </View>

//                 <TouchableOpacity
//                   style={[
//                     styles.loginButton,
//                     loading && styles.loginButtonLoading,
//                   ]}
//                   onPress={handleLogin}
//                   disabled={loading}
//                 >
//                   <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.loginButtonGradient}>
//                     <Text style={styles.loginButtonText}>
//                       {loading ? 'Signing In...' : 'Sign In'}
//                     </Text>
//                   </LinearGradient>
//                 </TouchableOpacity>

//                 <TouchableOpacity onPress={() => navigation.navigate('ChangePassword')} style={styles.forgotPasswordButton}>
//                   <Text style={styles.forgotPasswordText}>Change Password</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </ScrollView>
//         </LinearGradient>
//       </KeyboardAvoidingView>
//     );
//   };

// const styles = StyleSheet.create({
//    headerSection: {
//     alignItems: 'center',
//     marginBottom: 30,
//   },
//   universityName: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     color: '#fff',
//     textTransform: 'uppercase',
//   },
//   universitySubtitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#fff',
//     textTransform: 'uppercase',
//     marginTop: -5,
//   },
//   systemTitle: {
//     fontSize: 16,
//     color: '#e0e0e0',
//     marginVertical: 15,
//     textAlign: 'center',
//   },
//   roleTabs: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     marginTop: 10,
//     width: '100%',
//   },
//   roleTab: {
//     paddingHorizontal: 25,
//     paddingVertical: 10,
//     marginHorizontal: 5,
//   },
//   activeRoleTab: {
//     borderBottomWidth: 2,
//     borderBottomColor: '#fff',
//   },
//   roleTabText: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#e0e0e0',
//   },
//   activeRoleTabText: {
//     color: '#fff',
//   },
  
//   // Modify the loginTitle to match your image
//   loginTitle: {
//     fontSize: 16,
//     color: '#fff',
//     marginBottom: 20,
//     textAlign: 'center',
//   },
//   container: { flex: 1 },
//   gradient: { flex: 1 },
//   scrollContainer: { padding: 20, paddingTop: 40 },
//   logoSection: { alignItems: 'center', marginBottom: 20 },
//   logoContainer: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: '#8b5cf6',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 10,
//   },
//   appTitle: { fontSize: 22, color: '#fff', fontWeight: 'bold' },
//   appSubtitle: { fontSize: 16, color: '#e0e0e0' },
//   formContainer: {
//     backgroundColor: 'rgba(255,255,255,0.1)',
//     padding: 20,
//     borderRadius: 16,
//   },
//   roleContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 20,
//   },
//   roleButton: {
//   flexDirection: 'row',
//   alignItems: 'center',
//   justifyContent: 'center',
//   paddingVertical: 12,
//   paddingHorizontal: 20, // increase this
//   borderRadius: 8,
//   marginHorizontal: 5,
//   minWidth: 120, // add this
// },
//  roleButtonText: {
//   fontSize: 16,
//   fontWeight: '600',
// },

//   inputContainer: { marginBottom: 20 },
//   loginTitle: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#fff',
//     marginBottom: 20,
//     textAlign: 'center',
//   },
//   inputWrapper: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     borderColor: '#ccc',
//     backgroundColor: 'white',
//     borderWidth: 1,
//     borderRadius: 8,
//     marginBottom: 15,
//     paddingHorizontal: 10,
//     height: 48,
//   },
//   textInput: { flex: 1, paddingLeft: 10, color: '#333' },
//   eyeButton: { paddingHorizontal: 5 },
//   loginButton: { marginTop: 10 },
//   loginButtonGradient: {
//     padding: 14,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   loginButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   forgotPasswordButton: {
//     marginTop: 12,
//     alignItems: 'center',
//   },
//   forgotPasswordText: {
//   color: '#fff',
//   fontSize: 14,
//   fontWeight: '600',
//   textAlign: 'center',
//   textDecorationLine: 'underline',
// },
//   loginButtonLoading: { opacity: 0.7 },
// });

// export default LoginScreen;


import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const API_BASE_URL = 'https://esm-backend-p334.onrender.com';

const LoginScreen = ({ navigation, onLogin }) => {
  const [role, setRole] = useState('student');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!userId || !password) {
      Alert.alert('Error', 'Please enter both fields.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
        role,
        userId,
        password,
      });

      if (response.data.success) {
        const userData = {
          role,
          userId,
          name: response.data.user.name,
          token: response.data.token || null,
        };

        onLogin(userData);
        navigation.navigate(role === 'invigilator' ? 'InvigilatorDashboard' : 'StudentDashboard');
        Alert.alert('Success', 'Login successful!');
      } else {
        Alert.alert('Login Failed', response.data.msg || 'Login failed');
      }
    } catch (error) {
      Alert.alert('Login Error', error.response?.data?.msg || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
<LinearGradient
  colors={['#1babb5', '#031a1c']}
  style={styles.gradient}

  start={{x: 0, y: 0}} 
  end={{x: 1, y: 1}}
>


        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Section */}
          <View style={styles.header}>
            <Text style={styles.universityName}>ADITYA</Text>
            <Text style={styles.universitySubtitle}>UNIVERSITY</Text>
            <Text style={styles.systemTitle}>Exam Seating Management </Text>
          </View>

          {/* Role Selector */}
          <View style={styles.roleContainer}>
            {['student', 'invigilator'].map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.roleButton, role === r && styles.activeRoleButton]}
                onPress={() => setRole(r)}
              >
                <Text style={[styles.roleText, role === r && styles.activeRoleText]}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Login Form */}
          <View style={styles.formContainer}>
            <Text style={styles.loginTitle}>
              {role.charAt(0).toUpperCase() + role.slice(1)} Login
            </Text>

            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="User ID"
                placeholderTextColor="#999"
                value={userId}
                onChangeText={setUserId}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity 
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#666"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.loginButton, loading && styles.disabledButton]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginButtonText}>
                {loading ? 'Signing In...' : 'Sign In'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={() => navigation.navigate('ChangePassword')}
            >
              <Text style={styles.forgotPasswordText}>Change Password </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  universityName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  universitySubtitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textTransform: 'uppercase',
    marginTop: -5,
    letterSpacing: 1,
  },
  systemTitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 15,
    textAlign: 'center',
  },
  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 20,
  },
  roleButton: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    marginHorizontal: 10,
  },
  activeRoleButton: {
    borderBottomWidth: 2,
    borderBottomColor: '#fff',
  },
  roleText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  activeRoleText: {
    color: '#fff',
  },
  formContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 25,
    marginTop: 10,
  },
  loginTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 25,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    height: 50,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: '100%',
    color: '#333',
    fontSize: 16,
  },
  eyeIcon: {
    padding: 5,
  },
  loginButton: {
    backgroundColor: '#0088cc',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
    elevation: 3,
  },
  disabledButton: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  forgotPassword: {
    alignSelf: 'center',
    marginTop: 20,
  },
  forgotPasswordText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;