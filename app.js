// Complete data is in data.js - make sure to include it in HTML
let comparativeChart, trendChart;

const mockData = {
    jobs: 12450,
    wages: 8500000,
    assets: 235,
    personDays: 185600,
    comparative: {
        district: [12450, 8500000, 235],
        state: [10200, 7200000, 198]
    },
    trend: {
        months: ['May 2025', 'Jun 2025', 'Jul 2025', 'Aug 2025', 'Sep 2025', 'Oct 2025'],
        jobs: [9800, 10500, 11200, 12100, 11800, 12450],
        wages: [6500000, 7100000, 7800000, 8200000, 8000000, 8500000]
    }
};

// Single DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', () => {
    loadStates();
    populateMonths();

    document.getElementById('stateSelect').addEventListener('change', loadDistricts);
    document.getElementById('districtSelect').addEventListener('change', updateDashboard);
    document.getElementById('monthSelect').addEventListener('change', updateDashboard);
    document.getElementById('btnAutoDetect').addEventListener('click', autoDetectLocation);
});

function loadStates() {
    const select = document.getElementById('stateSelect');
    select.innerHTML = '<option value="">Select State / राज्य चुनें</option>' +
        indianStatesAndDistricts.states.map(s =>
            `<option value="${s.id}">${s.name}</option>`
        ).join('');
}

function loadDistricts(callback) {
    const stateId = parseInt(document.getElementById('stateSelect').value);
    const select = document.getElementById('districtSelect');

    if (!stateId) {
        select.innerHTML = '<option value="">Select District / जिला चुनें</option>';
        return;
    }

    const districts = indianStatesAndDistricts.districts[stateId] || [];
    select.innerHTML = '<option value="">Select District / जिला चुनें</option>' +
        districts.map(d => `<option value="${d.id}">${d.name}</option>`).join('');

    if (callback) callback();
}

function updateDashboard() {
    const districtId = document.getElementById('districtSelect').value;

    if (!districtId) return;

    // Show selected district name
    const stateSelect = document.getElementById('stateSelect');
    const districtSelect = document.getElementById('districtSelect');
    const stateName = stateSelect.options[stateSelect.selectedIndex].text;
    const districtName = districtSelect.options[districtSelect.selectedIndex].text;

    console.log(`Showing data for: ${districtName}, ${stateName}`);

    // Update statistics cards
    document.getElementById('jobsGiven').textContent = mockData.jobs.toLocaleString('en-IN');
    document.getElementById('wagePaid').textContent = '₹' + (mockData.wages / 10000000).toFixed(2) + ' Cr';
    document.getElementById('assetsCreated').textContent = mockData.assets.toLocaleString('en-IN');
    document.getElementById('personDays').textContent = (mockData.personDays / 100000).toFixed(2) + ' Lakh';

    // Draw both charts
    drawComparativeChart();
    drawTrendChart();
}

function drawComparativeChart() {
    const ctx = document.getElementById('comparativeChart');
    
    if (!ctx) {
        console.error('Canvas element "comparativeChart" not found');
        return;
    }

    // Destroy existing chart if it exists
    if (comparativeChart) {
        comparativeChart.destroy();
    }

    comparativeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jobs Provided', 'Wages Paid (₹ Cr)', 'Assets Created'],
            datasets: [
                {
                    label: 'Your District',
                    data: [
                        mockData.comparative.district[0],
                        mockData.comparative.district[1] / 10000000,
                        mockData.comparative.district[2]
                    ],
                    backgroundColor: '#66bb6a'
                },
                {
                    label: 'State Average',
                    data: [
                        mockData.comparative.state[0],
                        mockData.comparative.state[1] / 10000000,
                        mockData.comparative.state[2]
                    ],
                    backgroundColor: '#ffa726'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { font: { size: 14 } }
                }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function drawTrendChart() {
    const ctx = document.getElementById('trendChart');
    
    if (!ctx) {
        console.error('Canvas element "trendChart" not found');
        return;
    }

    // Destroy existing chart if it exists
    if (trendChart) {
        trendChart.destroy();
    }

    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: mockData.trend.months,
            datasets: [
                {
                    label: 'Jobs Provided',
                    data: mockData.trend.jobs,
                    borderColor: '#66bb6a',
                    backgroundColor: 'rgba(102, 187, 106, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { font: { size: 14 } }
                }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function populateMonths() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const select = document.getElementById('monthSelect');
    const year = 2025;
    select.innerHTML = months.map((m, i) =>
        `<option value="${year}-${(i + 1).toString().padStart(2, '0')}">${m} ${year}</option>`
    ).join('');
    select.value = '2025-10';
}

function autoDetectLocation() {
    const btn = document.getElementById('btnAutoDetect');
    const originalText = btn.textContent;

    // Check if geolocation is supported
    if (!navigator.geolocation) {
        alert('❌ Geolocation is not supported by your browser.\n\nPlease select your district manually.');
        return;
    }

    // Update button state
    btn.textContent = '🔄 Detecting Location...';
    btn.disabled = true;

    // Request location with high accuracy
    navigator.geolocation.getCurrentPosition(
        // Success callback
        function (position) {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            console.log('Location detected:', lat, lon);

            detectDistrictFromCoordinates(lat, lon);

            // Reset button
            btn.textContent = '✅ Location Detected!';
            setTimeout(() => {
                btn.textContent = originalText;
                btn.disabled = false;
            }, 2000);
        },
        // Error callback
        function (error) {
            console.error('Geolocation error:', error);

            let errorMessage = '';
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = '❌ Location access denied!\n\n' +
                        'Please allow location access in your browser settings.\n\n' +
                        '1. Click the 🔒 icon in address bar\n' +
                        '2. Allow Location access\n' +
                        '3. Refresh the page';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = '❌ Location information unavailable.\n\nPlease select your district manually.';
                    break;
                case error.TIMEOUT:
                    errorMessage = '❌ Location request timed out.\n\nPlease try again or select manually.';
                    break;
                default:
                    errorMessage = '❌ An unknown error occurred.\n\nPlease select your district manually.';
            }

            alert(errorMessage);

            // Reset button
            btn.textContent = originalText;
            btn.disabled = false;
        },
        // Options
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

function detectDistrictFromCoordinates(lat, lon) {
    const cityCoordinates = {
        // Tamil Nadu
        chennai: { lat: 13.0827, lon: 80.2707, state: 23, district: 2303 },
        coimbatore: { lat: 11.0168, lon: 76.9558, state: 23, district: 2304 },
        // Karnataka
        bangalore: { lat: 12.9716, lon: 77.5946, state: 11, district: 1105 },
        mysore: { lat: 12.2958, lon: 76.6394, state: 11, district: 1122 },
        // Maharashtra
        mumbai: { lat: 19.0760, lon: 72.8777, state: 14, district: 1417 },
        pune: { lat: 18.5204, lon: 73.8567, state: 14, district: 1426 },
        // Delhi
        delhi: { lat: 28.6139, lon: 77.2090, state: 32, district: 3203 },
        // Uttar Pradesh
        lucknow: { lat: 26.8467, lon: 80.9462, state: 26, district: 2649 },
        varanasi: { lat: 25.3176, lon: 82.9739, state: 26, district: 2675 },
        agra: { lat: 27.1767, lon: 78.0081, state: 26, district: 2601 },
        // West Bengal
        kolkata: { lat: 22.5726, lon: 88.3639, state: 28, district: 2812 },
        // Rajasthan
        jaipur: { lat: 26.9124, lon: 75.7873, state: 21, district: 2123 },
        // Gujarat
        ahmedabad: { lat: 23.0225, lon: 72.5714, state: 7, district: 701 },
        surat: { lat: 21.1702, lon: 72.8311, state: 7, district: 729 }
    };

    // Find nearest city
    let nearestCity = null;
    let minDistance = Infinity;

    for (const [city, coords] of Object.entries(cityCoordinates)) {
        const distance = Math.sqrt(
            Math.pow(lat - coords.lat, 2) + Math.pow(lon - coords.lon, 2)
        );
        if (distance < minDistance) {
            minDistance = distance;
            nearestCity = coords;
        }
    }

    if (nearestCity && minDistance < 1) {
        // Set the state
        document.getElementById('stateSelect').value = nearestCity.state;

        // Load districts
        loadDistricts(() => {
            // Set the district
            document.getElementById('districtSelect').value = nearestCity.district;

            // Update dashboard
            updateDashboard();

            const stateSelect = document.getElementById('stateSelect');
            const districtSelect = document.getElementById('districtSelect');
            const stateName = stateSelect.options[stateSelect.selectedIndex].text;
            const districtName = districtSelect.options[districtSelect.selectedIndex].text;

            alert(`📍 Location Detected!\n\n${districtName}, ${stateName}`);
        });
    } else {
        alert(`📍 Location detected: ${lat.toFixed(4)}, ${lon.toFixed(4)}\n\n` +
            'Could not automatically determine your district.\n' +
            'Please select manually from the dropdowns.');
    }
}
