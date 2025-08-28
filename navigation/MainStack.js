import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import StudentDashboard from '../screens/dashboard/StudentDashboard';
import InvigilatorDashboard from '../screens/dashboard/InvigilatorDashboard';
import AdminDashboard from '../screens/dashboard/AdminDashboard';

const Stack = createStackNavigator();

const MainStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StudentDashboard" component={StudentDashboard} />
      <Stack.Screen name="InvigilatorDashboard" component={InvigilatorDashboard} />
      <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
    </Stack.Navigator>
  );
};

export default MainStack;