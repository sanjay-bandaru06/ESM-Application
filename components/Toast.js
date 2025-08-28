// import React from 'react';
// import { View, Text, StyleSheet } from 'react-native';
// import { useToast } from '../contexts/ToastContext';
// import Icon from 'react-native-vector-icons/FontAwesome';

// const Toast = () => {
//   const { toast } = useToast();

//   if (!toast.visible) return null;

//   const bgColor = {
//     success: '#2ecc71',
//     error: '#e74c3c',
//     warning: '#f39c12',
//   }[toast.type] || '#2ecc71';

//   const iconName = {
//     success: 'check-circle',
//     error: 'exclamation-circle',
//     warning: 'exclamation-triangle',
//   }[toast.type] || 'info-circle';

//   return (
//     <View style={[styles.container, { backgroundColor: bgColor }]}>
//       <Icon name={iconName} size={20} color="white" style={styles.icon} />
//       <Text style={styles.text}>{toast.message}</Text>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     position: 'absolute',
//     bottom: 50,
//     left: 20,
//     right: 20,
//     padding: 15,
//     borderRadius: 10,
//     flexDirection: 'row',
//     alignItems: 'center',
//     zIndex: 999,
//   },
//   icon: {
//     marginRight: 10,
//   },
//   text: {
//     color: 'white',
//     fontSize: 16,
//     flex: 1,
//   },
// });

// export default Toast;