import React from 'react';
import { 
  View, 
  Text, 
  Image, 
  StyleSheet, 
  SafeAreaView, 
  TextInput,
  TouchableOpacity, 
  Pressable,
  Alert
} from 'react-native';
import CropMateFirstPage from '../../assets/Images/CropMateFirstPage.png';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function Login({ navigation }) {
  
  const [isLogin, setIsLogin] = useState(true);
  
  // State for form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  // State for validation errors
  const [errors, setErrors] = useState({
    email: '',
    password: '',
    name: ''
  });

  // Validate email format
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Validate password (at least 6 characters)
  const validatePassword = (password) => {
    return password.length >= 6;
  };

  // Validate name (at least 2 characters)
  const validateName = (name) => {
    return name.trim().length >= 2;
  };

  // Handle form submission
  const handleSubmit = () => {
    if (isLogin) {
      // Login validation
      const newErrors = {
        email: !email ? 'Email is required' : !validateEmail(email) ? 'Invalid email format' : '',
        password: !password ? 'Password is required' : !validatePassword(password) ? 'Password must be at least 6 characters' : '',
        name: ''
      };
      
      setErrors(newErrors);
      
      // Check if there are no errors
      if (!newErrors.email && !newErrors.password) {
        // Alert.alert('Success', 'Login successful!');
        navigation.navigate('MainTabs');
      }
    } else {
      // Signup validation
      const newErrors = {
        email: !email ? 'Email is required' : !validateEmail(email) ? 'Invalid email format' : '',
        password: !password ? 'Password is required' : !validatePassword(password) ? 'Password must be at least 6 characters' : '',
        name: !name ? 'Name is required' : !validateName(name) ? 'Name must be at least 2 characters' : ''
      };
      
      setErrors(newErrors);
      
      // Check if there are no errors
      if (!newErrors.email && !newErrors.password && !newErrors.name) {
        // Alert.alert('Success', 'Account created successfully!');
        navigation.navigate('MainTabs');
      }
    }
  };

  // Clear errors when switching between login/signup
  const toggleForm = (isLoginForm) => {
    setIsLogin(isLoginForm);
    setErrors({ email: '', password: '', name: '' });
    setEmail('');
    setPassword('');
    setName('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Image source={CropMateFirstPage} style={styles.CropMateFirstPage}>
      </Image>
      <View style={styles.switchContainer}>
        <Pressable 
          style={[styles.option, isLogin && styles.activeOption]}
          onPress={() => toggleForm(true)}
        >
          <Text style={[styles.optionText, isLogin && styles.activeText]}>Log in</Text>
        </Pressable>
        
        <Pressable 
          style={[styles.option, !isLogin && styles.activeOption]}
          onPress={() => toggleForm(false)}
        >
          <Text style={[styles.optionText, !isLogin && styles.activeText]}>Sign up</Text>
        </Pressable>
      </View>
      {
        isLogin ? (
          <View style={styles.inputContainer}>
            <Text style={styles.textInput}>Your Email</Text>
            <TextInput 
              style={[styles.inputField, errors.email && styles.inputError]} 
              placeholder='contact@gmail.com'
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
            
            <Text style={styles.textInput}>Password</Text>
            <TextInput 
              style={[styles.inputField, errors.password && styles.inputError]} 
              placeholder='********'
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
            
            <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
              <Text style={styles.forgot}>Forgot password?</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
                style={styles.button} 
                onPress={handleSubmit}
            >
                <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
            <Text style={styles.or}>----------Or----------</Text>
            <TouchableOpacity 
                style={styles.googleButton}
            >
              <Ionicons name="logo-google" size={30} color="#1e6107ff" />
              <Text style={styles.googleButtonText}>Login with Google</Text>
            </TouchableOpacity>
            <Text style={styles.account}>Don't have an account?<Text style={styles.signUp} onPress={() => toggleForm(false)}> Sign up</Text></Text>
          </View>
        ):(
          <View style={styles.inputContainer}>
            <Text style={styles.textInput}>Your Name</Text>
            <TextInput 
              style={[styles.inputField, errors.name && styles.inputError]} 
              placeholder='Enter your name...'
              value={name}
              onChangeText={setName}
            />
            {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
            
            <Text style={styles.textInput}>Your Email</Text>
            <TextInput 
              style={[styles.inputField, errors.email && styles.inputError]} 
              placeholder='contact@gmail.com...'
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
            
            <Text style={styles.passwordTextInput}>Create Password</Text>
            <TextInput 
              style={[styles.inputField, errors.password && styles.inputError]} 
              placeholder='Enter your Password...'
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
            
            <TouchableOpacity 
                style={styles.button2} 
                onPress={handleSubmit}
            >
                <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
            <Text style={styles.or}>----------Or----------</Text>
            <TouchableOpacity 
                style={styles.googleButton}
            >
              <Ionicons name="logo-google" size={30} color="#1e6107ff" />
              <Text style={styles.googleButtonText}>Sign up with Google</Text>
            </TouchableOpacity>
          </View>
        )
      }
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:{
    flex: 1,
    padding: 5,  
    alignItems: 'center',
    backgroundColor: 'white'
  },
  CropMateFirstPage:{
    width: '40%',
    height: '20%',
    marginBottom: '5%'
  },
  switchContainer: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 25,
    padding: 4,
    margin: 16,
  },
  option: {
    flex: 1,
    paddingVertical: 5,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignItems: 'center',
  },
  activeOption: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  optionText: {
    fontSize: 16,
    color: 'gray',
  },
  activeText: {
    color: 'black',
    fontWeight: '600',
  },
  inputField:{
    borderWidth: 1,
    width: '90%',
    height: 40,
    borderRadius: 5,
    borderColor: 'lightgray',
    padding: 10,
    margin: 5
  },
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    alignSelf: 'flex-start',
    marginLeft: '5%',
    marginTop: -3,
    marginBottom: 5,
  },
  textInput:{
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 5,
    position: 'relative',
    right: '35%'
  },
  passwordTextInput:{
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 5,
    position: 'relative',
    right: '30%'
  },
  inputContainer:{
    width: '90%',
    alignItems: 'center'
  },
  forgot:{
    color: '#3b6dc8ff',
    alignSelf: 'flex-end',
    marginRight: '5%',
    marginBottom: 10,
  },
  or:{
    color: 'lightgray',
    margin: 10,
  },
  button:{
    backgroundColor: '#1e6107ff',
    width: '90%',
    padding: '5%',
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  button2:{
    backgroundColor: '#1e6107ff',
    width: '90%',
    padding: '5%',
    borderRadius: 10,
    alignItems: 'center',
    margin: 10
  },
  buttonText:{
      fontWeight: 'bold',
      color: 'white'
  },
  googleButton:{
    backgroundColor: 'white',
    width: '90%',
    padding: '5%',
    borderRadius: 10,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'lightgray',
    display: 'flex',
    flexDirection: 'row'
  },
  googleButtonText:{
    fontWeight: 'bold',
    margin: 5
  },
  account:{
    color: 'lightgray',
    margin: 10,
    fontWeight: 'bold',
  },
  signUp:{
    color: '#3b6dc8ff',
  }
});