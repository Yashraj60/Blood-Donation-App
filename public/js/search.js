// Listen for a click on the "Search" button
document.getElementById('search-btn').addEventListener('click', async () => {
    const bloodGroup = document.getElementById('blood-group').value;
    const city = document.getElementById('city').value;
    const tbody = document.getElementById('results-body');

    // Show a loading message while fetching
    tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">Searching...</td></tr>';

    try {
        // Build the query string based on what the user entered
        const params = new URLSearchParams();
        if (bloodGroup) params.append('blood_group', bloodGroup);
        if (city) params.append('city', city);

        // Fetch data from our REST API (Practical 9)
        const response = await fetch(`/api/donors/search?${params.toString()}`);
        const donors = await response.json();

        if (!response.ok) {
            throw new Error(donors.error || 'Failed to fetch data');
        }

        // If no donors are found, show a friendly message
        if (donors.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-danger fw-bold">No available donors found for this search.</td></tr>';
            return;
        }

        // Map through the donor array and build HTML table rows
        tbody.innerHTML = donors.map(donor => {
            const lastDonation = donor.last_donation_date 
                ? new Date(donor.last_donation_date).toLocaleDateString() 
                : 'N/A';

            return `
                <tr>
                    <td class="fw-bold">${donor.full_name}</td>
                    <td><span class="badge bg-danger fs-6">${donor.blood_group}</span></td>
                    <td>${donor.city}</td>
                    <td>${donor.contact_number}</td>
                    <td>${lastDonation}</td>
                </tr>
            `;
        }).join('');

    } catch (err) {
        console.error(err);
        tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-danger fw-bold">Error: ${err.message}</td></tr>`;
    }
});