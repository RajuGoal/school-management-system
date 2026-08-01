// Test teacher login process
import fetch from 'node-fetch';
import * as dotenv from 'dotenv';

dotenv.config();

const API_URL = 'http://localhost:5000/api';

async function testTeacherLogin() {
  try {
    console.log('Testing teacher login process...');
    
    // 1. Attempt to login with teacher credentials
    console.log('1. Logging in as teacher...');
    const loginResponse = await fetch(`${API_URL}/auth/teacher/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: 'teacher',
        password: 'teacher123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log(`Login response status: ${loginResponse.status}`);
    
    if (!loginData.success) {
      console.error('Login failed:', loginData.error);
      return;
    }
    
    console.log('Login successful! Received token and user data:');
    console.log('User:', loginData.data.user);
    console.log('Token received:', loginData.data.token ? 'Yes' : 'No');
    
    const token = loginData.data.token;
    
    // 2. Test accessing protected endpoint
    console.log('\n2. Testing access to protected endpoint with token...');
    const classesResponse = await fetch(`${API_URL}/classes`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const classesData = await classesResponse.json();
    console.log(`Classes API response status: ${classesResponse.status}`);
    
    if (!classesData.success) {
      console.error('Failed to access classes:', classesData.error);
      return;
    }
    
    console.log('Successfully accessed classes endpoint!');
    console.log(`Retrieved ${classesData.data?.length || 0} classes`);
    
    // 3. Test accessing students endpoint
    console.log('\n3. Testing access to students endpoint with token...');
    const studentsResponse = await fetch(`${API_URL}/students`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const studentsData = await studentsResponse.json();
    console.log(`Students API response status: ${studentsResponse.status}`);
    
    if (!studentsData.success) {
      console.error('Failed to access students:', studentsData.error);
      return;
    }
    
    console.log('Successfully accessed students endpoint!');
    console.log(`Retrieved ${studentsData.data?.length || 0} students`);
    
    console.log('\nAll tests completed successfully!');
    
  } catch (error) {
    console.error('Test failed with error:', error.message);
  }
}

testTeacherLogin(); 