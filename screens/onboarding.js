import React from 'react';
import { View, Text, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
import Onboarding from 'react-native-onboarding-swiper';
import LottieView from 'lottie-react-native';
import { useNavigation } from '@react-navigation/native';
import { setItem } from '../syncStorage';
import LoginScreen from './LoginScreen';


const { width, height } = Dimensions.get("window");

const OnboardingScreen = () => {
  const navigation = useNavigation();

  // Custom Next Button
  const NextButton = ({ ...props }) => (
    <TouchableOpacity style={styles.button} {...props}>
      <Text style={styles.buttonText}>Next</Text>
    </TouchableOpacity>
  );

  // Custom Skip Button
  // const SkipButton = ({ ...props }) => (
  //   <TouchableOpacity style={styles.button} {...props}>
  //     <Text style={styles.buttonText}>Skip</Text>
  //   </TouchableOpacity>
  // );
  const SkipButton = ({ ...props }) => (
//   <TouchableOpacity
//     style={styles.button}
//     {...props}
//     // onPress={async () => {
//     //   await setItem('onboarded', '1');
//     //   navigation.navigate('Login'); // Or use navigation.replace('Login')
//     // }}
//     onPress={async () => {
//   await setItem('onboarded', '2');
//   onDone();
//    // This will trigger the switch in App.js
// }}

//   >
<TouchableOpacity
    style={styles.button}
    {...props}
    onPress={() => navigation.navigate('Login')} // Or use navigation.replace('Login')
  
  >
    <Text style={styles.buttonText}>Skip</Text>
  </TouchableOpacity>
);

  // Custom Done Button
  // const DoneButton = ({ ...props }) => (
  //   <TouchableOpacity style={styles.button} {...props} onPress={async () => {
  //     await setItem('onboarded', '1');
  //      navigation.navigate('Login');  // Use replace to prevent going back
  //   }}>
  //     <Text style={styles.buttonText}>Done</Text>
  //   </TouchableOpacity>
  // );

  const DoneButton = ({ ...props }) => (
  <TouchableOpacity
    style={styles.button}
    {...props}
    onPress={() => navigation.navigate('Login')} // Or use navigation.replace('Login')
  
  >
    <Text style={styles.buttonText}>Done</Text>
  </TouchableOpacity>
);
  

  return (
    <View style={styles.container}>
      <Onboarding
        NextButtonComponent={NextButton} // Fix Next Button
        SkipButtonComponent={SkipButton} // Fix Skip Button
        DoneButtonComponent={DoneButton} // Fix Done Button
       
        pages={[
          {
            backgroundColor: '#ffb380',
            image: (
              <View style={styles.pageContainer}>
                <LottieView style={styles.lottie1} source={require('../assets/blats.json')} autoPlay loop />

                <LottieView style={styles.lottie} source={require('../assets/Animation - 1751003278902.json')} autoPlay loop />
                
                {/* <Text style={styles.title}>Welcome to Exam seating Management</Text> */}
                <Text style={styles.subtitle}></Text>
              </View>
            ),
            title: 'Welcome to Exam seating Management',
            subtitle: '',
          },
          {
            backgroundColor: '#a78bfa',
            image: (
              <View style={styles.pageContainer}>
                <LottieView style={styles.lottie} source={require('../assets/Animation - 1750873228237.json')} autoPlay loop />
              </View>
            ),
            title: 'Admin Control Panel',
            subtitle: 'Manage Exams, Allocate Rooms, and Assign Faculty with Ease.',
          },
          {
            backgroundColor: '#fef3c7',
            image: (
              <View style={styles.pageContainer}>
                <LottieView style={styles.lottie} source={require("../assets/Animation - 1751000797394.json")} autoPlay loop />
              </View>
            ),
            title: 'Student Dashboard',
            subtitle: 'Know Your Seat. Be On Time. Stay Focused.',
          },
          {
            backgroundColor: '#a7a4d0',
            image: (
              <View style={styles.pageContainer}>
                <LottieView style={styles.lottie} source={require("../assets/Animation - 1751019591131.json")} autoPlay loop />
              </View>
            ),
            title: ' Faculty / Invigilator Portal',
            subtitle: 'Monitor Rooms and Mark Attendance Without the Paperwork.',
          },
          {
            backgroundColor: 'white',
            image: (
              <View style={styles.pageContainer}>
                <LottieView style={styles.lottie} source={require("../assets/Animation - 1750875802686.json")} autoPlay loop />
                <Text style={styles.subtitle}>Admin schedule exams, assign rooms & faculty, and send updates via email.</Text>

                <LottieView style={styles.lottie} source={require("../assets/Animation - 1750875929571.json")} autoPlay loop />
                <Text style={styles.subtitle}>Receive your assigned room and student list via email, and manage attendance easily.</Text>
                
              </View>
            ),
            title: '',
            subtitle: '',
          },
        ]}
      />
    </View>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  pageContainer: {
    width: width * 0.9,
    alignItems: "center",
    justifyContent: "center",
  },
  lottie: {
    width: width * 0.8,
    height: width * 0.8,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 26,
    textAlign: "center",
    marginTop: 20,
    color: "#333",
  },
  subtitle: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 10,
    color: "#555",
  },
  button: {
    backgroundColor: "#000",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    margin:10
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});


// import React from 'react';
// import { View, Text, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
// import Onboarding from 'react-native-onboarding-swiper';
// import LottieView from 'lottie-react-native';
// import { useNavigation } from '@react-navigation/native';
// import { setItem } from '../syncStorage';

// const { width } = Dimensions.get("window");

// const OnboardingScreen = () => {
//   const navigation = useNavigation();

//   // Custom Next Button
//   const NextButton = (props) => (
//     <TouchableOpacity style={styles.button} {...props}>
//       <Text style={styles.buttonText}>Next</Text>
//     </TouchableOpacity>
//   );

//   // Custom Skip Button
//   const SkipButton = (props) => (
//     <TouchableOpacity
//       style={styles.button}
//       {...props}
//       onPress={async () => {
//         await setItem('onboarded', '1');
//         navigation.navigate('Login');
//       }}
//     >
//       <Text style={styles.buttonText}>Skip</Text>
//     </TouchableOpacity>
//   );

//   // Custom Done Button
//   const DoneButton = (props) => (
//     <TouchableOpacity
//       style={styles.button}
//       {...props}
//       onPress={async () => {
//         await setItem('onboarded', '1');
//         navigation.navigate('Login');
//       }}
//     >
//       <Text style={styles.buttonText}>Done</Text>
//     </TouchableOpacity>
//   );

//   return (
//     <View style={styles.container}>
//       <Onboarding
//         NextButtonComponent={NextButton}
//         SkipButtonComponent={SkipButton}
//         DoneButtonComponent={DoneButton}
//         pages={[
//           {
//             backgroundColor: '#fff',
//             image: (
//               <View style={styles.pageContainer}>
//                 <LottieView style={styles.lottie} source={require('../assets/blats.json')} autoPlay loop />
//                 <Text style={styles.title}>Welcome to Aditya Hostel</Text>
//                 <Text style={styles.subtitle}>A comfortable and safe hostel for students!</Text>
//                 <LottieView style={styles.lottie} source={require('../assets/Animation - 1750873228237.json')} autoPlay loop />
//               </View>
//             ),
//             title: '',
//             subtitle: '',
//           },
//           {
//             backgroundColor: '#a78bfa',
//             image: (
//               <View style={styles.pageContainer}>
//                 <LottieView style={styles.lottie} source={require('../assets/Animation - 1750874426777.json')} autoPlay loop />
//               </View>
//             ),
//             title: 'Breakfast',
//             subtitle: 'Start your day with a healthy breakfast!',
//           },
//           {
//             backgroundColor: '#fef3c7',
//             image: (
//               <View style={styles.pageContainer}>
//                 <LottieView style={styles.lottie} source={require("../assets/Animation - 1750875802686.json")} autoPlay loop />
//               </View>
//             ),
//             title: 'Lunch',
//             subtitle: 'Nutritious meals to keep you energized!',
//           },
//           {
//             backgroundColor: '#a7a4d0',
//             image: (
//               <View style={styles.pageContainer}>
//                 <LottieView style={styles.lottie} source={require("../assets/Animation - 1750875929571.json")} autoPlay loop />
//               </View>
//             ),
//             title: 'Snacks',
//             subtitle: 'Tasty evening snacks to refresh your mood!',
//           },
//           {
//             backgroundColor: '#a7f3d0',
//             image: (
//               <View style={styles.pageContainer}>
//                 <LottieView style={styles.lottie} source={require("../assets/Animation - 1750876657487.json")} autoPlay loop />
//               </View>
//             ),
//             title: 'Dinner',
//             subtitle: 'A wholesome meal to end your day!',
//           },
//         ]}
//       />
//     </View>
//   );
// };

// export default OnboardingScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "white",
//   },
//   pageContainer: {
//     width: width * 0.9,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   lottie: {
//     width: width * 0.8,
//     height: width * 0.8,
//   },
//   title: {
//     fontWeight: 'bold',
//     fontSize: 26,
//     textAlign: "center",
//     marginTop: 20,
//     color: "#333",
//   },
//   subtitle: {
//     fontSize: 18,
//     textAlign: "center",
//     marginTop: 10,
//     color: "#555",
//   },
//   button: {
//     backgroundColor: "#000",
//     paddingVertical: 10,
//     paddingHorizontal: 20,
//     borderRadius: 20,
//     margin: 10
//   },
//   buttonText: {
//     color: "white",
//     fontSize: 16,
//     fontWeight: "bold",
//   },
// });
