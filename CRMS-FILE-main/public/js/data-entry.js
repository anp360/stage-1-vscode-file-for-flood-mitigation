// API Base URL
const API_URL = 'http://localhost:3000/api';

// Set current date and time
function setCurrentDateTime() {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().slice(0, 5);
    
    document.getElementById('entryDate').value = dateStr;
    document.getElementById('entryTime').value = timeStr;
}

// Load recent submissions
async function loadRecentSubmissions() {
    try {
        const response = await fetch(`${API_URL}/data`);
        if (!response.ok) {
            throw new Error(`API error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        const tbody = document.getElementById('recentSubmissions');
        if (!Array.isArray(data) || data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="no-data">No recent submissions (API returned empty)</td></tr>';
            return;
        }
        // Show last 5 entries
        const recentData = data.slice(-5).reverse();
        tbody.innerHTML = recentData.map(entry => `
            <tr>
                <td>${entry.date || entry.dateTime || 'N/A'}</td>
                <td>${entry.time || 'N/A'}</td>
                <td>${entry.waterLevel ? entry.waterLevel + ' ft' : 'N/A'}</td>
                <td>${entry.mcft ? entry.mcft + ' MCFT' : 'N/A'}</td>
                <td>${entry.inflowCusecs || 'N/A'} cusecs</td>
            </tr>
        `).join('');
    } catch (error) {
        const tbody = document.getElementById('recentSubmissions');
        tbody.innerHTML = `<tr><td colspan="5" class="no-data">Error loading submissions: ${error.message}</td></tr>`;
        console.error('Error loading recent submissions:', error);
    }
}

// Preview calculation before submission
async function previewCalculation() {
    try {
        const date = document.getElementById('entryDate').value;
        const time = document.getElementById('entryTime').value;
        const mcft = parseFloat(document.getElementById('mcft').value);
        
        if (!date || !time || !mcft) {
            showMessage('Please fill in all required fields', 'error');
            return;
        }
        
        const response = await fetch(`${API_URL}/data`);
        const data = await response.json();
        
        const previewSection = document.getElementById('previewSection');
        
        if (data.length === 0) {
            document.getElementById('prevReading').textContent = 'N/A (First entry)';
            document.getElementById('timeDiff').textContent = 'N/A';
            document.getElementById('mcftDiff').textContent = 'N/A';
            document.getElementById('calculatedInflow').textContent = 'N/A';
        } else {
            const previousEntry = data[data.length - 1];
            const currentDateTime = `${date} ${time}`;
            
            // Calculate time difference
            const timeDiffMs = new Date(currentDateTime) - new Date(previousEntry.dateTime);
            const timeDiffSeconds = timeDiffMs / 1000;
            const timeDiffHours = timeDiffSeconds / 3600;
            
            // Calculate MCFT difference
            const mcftDiff = mcft - previousEntry.mcft;
            
            // Calculate inflow
            const inflowCusecs = (mcftDiff * Math.pow(10, 6)) / timeDiffSeconds;
            
            document.getElementById('prevReading').textContent = 
                `${previousEntry.date} ${previousEntry.time} - ${previousEntry.mcft} MCFT`;
            document.getElementById('timeDiff').textContent = `${timeDiffHours.toFixed(2)} hours`;
            document.getElementById('mcftDiff').textContent = `${mcftDiff.toFixed(2)} MCFT`;
            document.getElementById('calculatedInflow').textContent = `${inflowCusecs.toFixed(2)} cusecs`;
        }
        
        previewSection.style.display = 'block';
    } catch (error) {
        console.error('Error previewing calculation:', error);
        showMessage('Error previewing calculation', 'error');
    }
}

// Handle form submission
document.getElementById('dataEntryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const date = document.getElementById('entryDate').value;
    const time = document.getElementById('entryTime').value;
    const waterLevel = document.getElementById('waterLevel').value;
    const mcft = document.getElementById('mcft').value;
    
    try {
        const response = await fetch(`${API_URL}/data`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ date, time, waterLevel, mcft })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage('Data entry submitted successfully!', 'success');
            document.getElementById('dataEntryForm').reset();
            document.getElementById('previewSection').style.display = 'none';
            setCurrentDateTime();
            loadRecentSubmissions();
        } else {
            showMessage('Error submitting data: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Error submitting data:', error);
        showMessage('Error submitting data. Please try again.', 'error');
    }
});

// Show message
function showMessage(message, type) {
    const messageBox = document.getElementById('messageBox');
    messageBox.textContent = message;
    messageBox.className = `message-box ${type}`;
    
    setTimeout(() => {
        messageBox.className = 'message-box';
    }, 5000);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setCurrentDateTime();
    loadRecentSubmissions();
});
