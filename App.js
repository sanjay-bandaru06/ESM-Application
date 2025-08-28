
// import React, { useState, useEffect } from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import { createStackNavigator } from '@react-navigation/stack';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import LoginScreen from './screens/LoginScreen';
// import StudentDashboard from './screens/StudentDashboard';
// import InvigilatorDashboard from './screens/InvigilatorDashboard';
// import ChangePasswordScreen from './screens/auth/ChangePassword';
// import { AuthProvider } from './contexts/AuthContext';

// const Stack = createStackNavigator();

// const App = () => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//  useEffect(() => {
//   AsyncStorage.removeItem('authSession'); // ← this clears session
//   checkAuthStatus();
// }, []);


//   const checkAuthStatus = async () => {
//     try {
//       const authData = await AsyncStorage.getItem('authSession');
//       if (authData) {
//         setUser(JSON.parse(authData));
//       }
//     } catch (error) {
//       console.error('Error checking auth status:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleLogin = async (userData) => {
//     await AsyncStorage.setItem('authSession', JSON.stringify(userData));
//     setUser(userData);
//   };

//   const logout = async () => {
//     await AsyncStorage.removeItem('authSession');
//     setUser(null);
//   };

//   if (loading) return null;

//   return (
//     <AuthProvider>
//     <NavigationContainer>
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         {!user ? (
//           <>
//             <Stack.Screen name="Login">
//               {props => <LoginScreen {...props} onLogin={handleLogin} />}
//             </Stack.Screen>
//             <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
//           </>
//         ) : (
//           <>
//             {user.role === 'student' && (
//               <Stack.Screen name="StudentDashboard">
//                 {props => <StudentDashboard {...props} logout={logout} />}
//               </Stack.Screen>
//             )}
//             {user.role === 'invigilator' && (
//               <Stack.Screen name="InvigilatorDashboard">
//                 {props => <InvigilatorDashboard {...props} logout={logout} />}
//               </Stack.Screen>
//             )}
//           </>
//         )}
//       </Stack.Navigator>
//     </NavigationContainer>
//     </AuthProvider>
//   );
// };

// export default App;

 




import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

import LoginScreen from './screens/LoginScreen';
import StudentDashboard from './screens/StudentDashboard';
import InvigilatorDashboard from './screens/InvigilatorDashboard';
import ChangePasswordScreen from './screens/auth/ChangePassword';
import OnboardingScreen from './screens/onboarding';
import { AuthProvider } from './contexts/AuthContext';
import { getItem } from './syncStorage';

const Stack = createStackNavigator();

const App = () => {
  const [user, setUser] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(null); // null = loading
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      try {
        const onboarded = await getItem('onboarded');
        console.log('onboarded value:', onboarded);

        if (onboarded !== '1') {
          setShowOnboarding(true);
          return;
        }

        setShowOnboarding(false); // ready to go to login or dashboard

        const authData = await AsyncStorage.getItem('authSession');
        if (authData) {
          setUser(JSON.parse(authData));
        }
      } catch (err) {
        console.error("Initialization failed:", err);
        setShowOnboarding(true); // fallback
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, []);

  const handleLogin = async (userData) => {
    await AsyncStorage.setItem('authSession', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('authSession');
    setUser(null);
  };

  if (loading || showOnboarding === null) return null;

  return (
    <AuthProvider>
      <NavigationContainer>
        {/* <Stack.Navigator screenOptions={{ headerShown: false }}>
          {showOnboarding ? (
            <Stack.Screen name="Onboarding">
              {(props) => (
                <OnboardingScreen {...props} onDone={() => setShowOnboarding(false)} />
              )}
            </Stack.Screen>
          ) : !user ? (
            <>
              <Stack.Screen name="Login">
                {(props) => <LoginScreen {...props} onLogin={handleLogin} />}
              </Stack.Screen>
              <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            </>
          ) : (
            <>
              {user.role === 'student' && (
                <Stack.Screen name="StudentDashboard">
                  {(props) => <StudentDashboard {...props} logout={logout} />}
                </Stack.Screen>
              )}
              {user.role === 'invigilator' && (
                <Stack.Screen name="InvigilatorDashboard">
                  {(props) => <InvigilatorDashboard {...props} logout={logout} />}
                </Stack.Screen>
              )}
            </>
          )}
        </Stack.Navigator> */}
        <Stack.Navigator screenOptions={{ headerShown: false }}>
  <Stack.Screen name="Onboarding">
    {(props) => (
      <OnboardingScreen {...props} onDone={() => setShowOnboarding(false)} />
    )}
  </Stack.Screen>
  <Stack.Screen name="Login">
    {(props) => <LoginScreen {...props} onLogin={handleLogin} />}
  </Stack.Screen>
  <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
  <Stack.Screen name="StudentDashboard">
    {(props) => <StudentDashboard {...props} logout={logout} />}
  </Stack.Screen>
  <Stack.Screen name="InvigilatorDashboard">
    {(props) => <InvigilatorDashboard {...props} logout={logout} />}
  </Stack.Screen>
</Stack.Navigator>

      </NavigationContainer>
    </AuthProvider>
  );
};

export default App;







 

