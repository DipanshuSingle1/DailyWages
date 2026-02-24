async function testRegistration() {
    console.log('--- Test 1: Successful Registration ---');
    const userData = {
        name: 'Test User ' + Date.now(),
        email: 'test' + Date.now() + '@example.com',
        password: 'password123',
        role: 'worker',
        phone: '1234567890',
        location: 'Test City'
    };

    try {
        const res = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        const data = await res.json();
        console.log('Status:', res.status, 'Data:', data);
    } catch (err) {
        console.log('Error:', err.message);
    }

    console.log('\n--- Test 2: Missing Fields ---');
    const incompleteData = { name: 'Only Name' };
    try {
        const res = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(incompleteData)
        });
        const data = await res.json();
        console.log('Status:', res.status, 'Data:', data);
    } catch (err) {
        console.log('Error:', err.message);
    }
}

testRegistration();
