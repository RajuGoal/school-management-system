// Test teacher API access using axios
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const baseURL = 'http://localhost:5000';

async function testTeacherApi() {
  try {
    console.log('Testing teacher API access...');
    
    // 1. Login as teacher
    console.log('\n1. Logging in as teacher...');
    const loginResponse = await axios.post(`${baseURL}/api/auth/teacher/login`, {
      username: 'teacher',
      password: 'teacher123'
    });
    
    if (!loginResponse.data.success) {
      console.error('Login failed:', loginResponse.data.error);
      return;
    }
    
    console.log('Login successful! User:', loginResponse.data.data.user);
    const token = loginResponse.data.data.token;
    
    // Create axios instance with auth token
    const api = axios.create({
      baseURL,
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    // 2. Test classes endpoint
    console.log('\n2. Testing classes endpoint...');
    try {
      const classesResponse = await api.get('/api/classes');
      console.log('Classes response status:', classesResponse.status);
      console.log('Classes data:', classesResponse.data);
    } catch (error) {
      console.error('Error fetching classes:', error.response?.data || error.message);
    }
    
    // 3. Test students endpoint
    console.log('\n3. Testing students endpoint...');
    try {
      const studentsResponse = await api.get('/api/students');
      console.log('Students response status:', studentsResponse.status);
      console.log('Students data:', studentsResponse.data);
    } catch (error) {
      console.error('Error fetching students:', error.response?.data || error.message);
    }
    
    console.log('\nAPI tests completed!');
    
  } catch (error) {
    console.error('Test failed with error:', error.message);
    if (error.response) {
      console.error('API Response Error:', {
        status: error.response.status,
        data: error.response.data
      });
    }
  }
}

testTeacherApi(); 