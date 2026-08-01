// Simple test script to check API connectivity
const fetch = require('node-fetch');

async function testApi() {
  try {
    console.log('Testing classes API endpoint...');
    
    // Get a token first
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@school.com',
        password: 'admin123'
      })
    });
    
    if (!loginResponse.ok) {
      const errorText = await loginResponse.text();
      console.error('Login failed:', loginResponse.status, errorText);
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.data.token;
    console.log('Login successful, got token');
    
    // Test creating a class
    const classData = {
      name: `Test Class ${Date.now()}`,
      grade: 10,
      section: 'A',
      classTeacher: 'John Smith',
      maxStudents: 30,
      currentStudents: 0,
      room: 'Test-101',
      schedule: []
    };
    
    console.log('Sending class data:', classData);
    
    const createResponse = await fetch('http://localhost:5000/api/classes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(classData)
    });
    
    const responseText = await createResponse.text();
    console.log('Response status:', createResponse.status);
    console.log('Response headers:', createResponse.headers.raw());
    console.log('Response text:', responseText);
    
    try {
      const responseJson = JSON.parse(responseText);
      console.log('Response JSON:', responseJson);
    } catch (e) {
      console.error('Failed to parse response as JSON');
    }
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testApi(); 