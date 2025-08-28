// // contents/ToastContent.js

// import React, { createContext, useContext, useState } from 'react';
// import { View, Text } from 'react-native';

// // Create Toast Context
// const ToastContext = createContext();

// // Hook to access toast
// export const useToast = () => useContext(ToastContext);

// // Toast UI Component
// export const Toast = () => {
//   const { toast } = useToast();

//   if (!toast.visible) return null;

//   const backgroundColor = {
//     success: 'green',
//     error: 'red',
//     warning: 'orange',
//   }[toast.type] || 'gray';

//   return (
//     <View style={{
//       position: 'absolute',
//       bottom: 50,
//       alignSelf: 'center',
//       backgroundColor,
//       padding: 12,
//       borderRadius: 8,
//       minWidth: 200,
//       alignItems: 'center',
//       elevation: 5,
//       zIndex: 1000,
//     }}>
//       <Text style={{ color: 'white', fontWeight: '600' }}>{toast.message}</Text>
//     </View>
//   );
// };

// // Provider to wrap around app
// export const ToastProvider = ({ children }) => {
//   const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

//   const showToast = (message, type = 'success') => {
//     setToast({ visible: true, message, type });
//     setTimeout(() => {
//       setToast(prev => ({ ...prev, visible: false }));
//     }, 3000);
//   };

//   return (
//     <ToastContext.Provider value={{ toast, showToast }}>
//       {children}
//       <Toast />
//     </ToastContext.Provider>
//   );
// };
