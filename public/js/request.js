const requestForm = document.getElementById('request-form');

if (requestForm) {
    requestForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Stop page reload
        
        const alertBox = document.getElementById('alert-box');
        const submitBtn = requestForm.querySelector('button[type="submit"]');
        
        // Disable button to prevent multiple submissions
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';

        // Collect data from the form
        const requestData = {
            requester_name: document.getElementById('requester_name').value,
            blood_group: document.getElementById('blood_group').value,
            city: document.getElementById('city').value,
            contact_number: document.getElementById('contact_number').value,
            message: document.getElementById('message').value
        };

        try {
            // Send POST request to backend (Practical 7 concept)
            const response = await fetch('/api/requests', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData)
            });

            const data = await response.json();

            if (response.ok) {
                // Show success message
                alertBox.innerHTML = `<div class="alert alert-success fw-bold">${data.message}</div>`;
                requestForm.reset(); // Clear the form
            } else {
                // Show error message
                alertBox.innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
            }
        } catch (err) {
            console.error(err);
            alertBox.innerHTML = `<div class="alert alert-danger">Server error. Please try again.</div>`;
        } finally {
            // Re-enable the button
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Request';
        }
    });
}