// 1. FETCH AND DISPLAY DONOR PROFILE
async function loadProfile() {
    try {
        // Call the protected API endpoint
        const response = await fetch('/api/donors/profile');
        
        if (response.status === 401) {
            // If unauthorized (not logged in), redirect to login page
            window.location.href = 'login.html?msg=' + encodeURIComponent('Please login to view your dashboard.');
            return;
        }

        const data = await response.json();

        if (response.ok) {
            // Populate the HTML elements with the data from the database
            document.getElementById('profile-name').textContent = data.full_name;
            document.getElementById('profile-blood').textContent = data.blood_group;
            document.getElementById('profile-city').textContent = data.city;
            document.getElementById('profile-contact').textContent = data.contact_number;
            
            // Format the date if it exists
            const dateDisplay = data.last_donation_date 
                ? new Date(data.last_donation_date).toLocaleDateString() 
                : 'Not donated yet';
            document.getElementById('profile-date').textContent = dateDisplay;
        } else {
            document.getElementById('alert-box').innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
        }
    } catch (err) {
        console.error(err);
        document.getElementById('alert-box').innerHTML = `<div class="alert alert-danger">Server error while loading profile.</div>`;
    }
}

// 2. LOGOUT LOGIC
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        try {
            // Call the logout API to destroy the session
            await fetch('/api/auth/logout', { method: 'POST' });
            // Redirect back to login page
            window.location.href = 'login.html?msg=' + encodeURIComponent('You have been logged out successfully.');
        } catch (err) {
            console.error("Logout failed", err);
        }
    });
}

// Run the loadProfile function as soon as the page loads
loadProfile();