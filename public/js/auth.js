// ============================================
// 1. REGISTRATION FORM LOGIC
// ============================================
const registerForm = document.getElementById('register-form');

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Stop the page from reloading
        
        const alertBox = document.getElementById('alert-box');
        
        // Collect data from the form
        const formData = {
            full_name: document.getElementById('full_name').value,
            username: document.getElementById('username').value,
            password: document.getElementById('password').value,
            blood_group: document.getElementById('blood_group').value,
            city: document.getElementById('city').value,
            contact_number: document.getElementById('contact_number').value
        };

        try {
            // Send POST request to backend (Practical 9 concepts)
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                // Show success message in green
                alertBox.innerHTML = `<div class="alert alert-success">${data.message} Redirecting to login...</div>`;
                // Redirect to login page after 1.5 seconds
                setTimeout(() => window.location.href = 'login.html', 1500);
            } else {
                // Show error message in red
                alertBox.innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
            }
        } catch (err) {
            alertBox.innerHTML = `<div class="alert alert-danger">Server error. Please try again.</div>`;
        }
    });
}

// ============================================
// 2. LOGIN FORM LOGIC
// ============================================
const loginForm = document.getElementById('login-form');

if (loginForm) {
    // Check if we were redirected here with an error message (e.g., ?msg=Please login)
    const urlParams = new URLSearchParams(window.location.search);
    const msg = urlParams.get('msg');
    if (msg) {
        document.getElementById('alert-box').innerHTML = `<div class="alert alert-warning">${msg}</div>`;
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const alertBox = document.getElementById('alert-box');
        
        const loginData = {
            username: document.getElementById('username').value,
            password: document.getElementById('password').value,
            remember: document.getElementById('remember').checked
        };

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginData)
            });

            const data = await response.json();

            if (response.ok) {
                // Login successful, redirect to dashboard
                alertBox.innerHTML = `<div class="alert alert-success">Login successful! Redirecting...</div>`;
                setTimeout(() => window.location.href = 'dashboard.html', 1000);
            } else {
                // Show error (wrong password, etc.)
                alertBox.innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
            }
        } catch (err) {
            alertBox.innerHTML = `<div class="alert alert-danger">Server error. Please try again.</div>`;
        }
    });
}