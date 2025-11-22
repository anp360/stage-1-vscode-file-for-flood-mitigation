// API Base URL
const API_URL = 'http://localhost:3000/api';

// Fetch and display latest status
async function loadLatestStatus() {
    try {
        const response = await fetch(`${API_URL}/data`);
        const data = await response.json();
        
        if (data.length > 0) {
            const latest = data[data.length - 1];
            document.getElementById('latestDate').textContent = `${latest.date} ${latest.time}`;
            document.getElementById('latestWaterLevel').textContent = `${latest.waterLevel} ft`;
            document.getElementById('latestMCFT').textContent = `${latest.mcft} MCFT`;
            document.getElementById('latestInflow').textContent = latest.inflowCusecs 
                ? `${latest.inflowCusecs} cusecs` 
                : 'N/A (First entry)';
        }
    } catch (error) {
        console.error('Error loading latest status:', error);
    }
}

// Fetch and display recent entries
async function loadRecentEntries() {
    try {
        const response = await fetch(`${API_URL}/data`);
        const data = await response.json();
        
        const tbody = document.getElementById('recentEntriesBody');
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="no-data">No data available</td></tr>';
            return;
        }
        
        // Show last 10 entries
        const recentData = data.slice(-10).reverse();
        
        tbody.innerHTML = recentData.map(entry => `
            <tr>
                <td>${entry.date}</td>
                <td>${entry.time}</td>
                <td>${entry.waterLevel}</td>
                <td>${entry.mcft}</td>
                <td>${entry.timeDiffHours || 'N/A'}</td>
                <td>${entry.mcftDifference || 'N/A'}</td>
                <td>${entry.inflowCusecs || 'N/A'}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading recent entries:', error);
        document.getElementById('recentEntriesBody').innerHTML = 
            '<tr><td colspan="7" class="no-data">Error loading data</td></tr>';
    }
}

// Quick calculator
function calculateInflow() {
    const prevMCFT = parseFloat(document.getElementById('prevMCFT').value);
    const prevDateTime = document.getElementById('prevDateTime').value;
    const currMCFT = parseFloat(document.getElementById('currMCFT').value);
    const currDateTime = document.getElementById('currDateTime').value;
    
    if (!prevMCFT || !prevDateTime || !currMCFT || !currDateTime) {
        document.getElementById('calculatorResult').innerHTML = 
            '<p style="color: #ef4444;">Please fill in all fields</p>';
        return;
    }
    
    // Calculate time difference in seconds
    const timeDiffMs = new Date(currDateTime) - new Date(prevDateTime);
    const timeDiffSeconds = timeDiffMs / 1000;
    const timeDiffHours = timeDiffSeconds / 3600;
    
    if (timeDiffSeconds <= 0) {
        document.getElementById('calculatorResult').innerHTML = 
            '<p style="color: #ef4444;">Current time must be after previous time</p>';
        return;
    }
    
    // Calculate MCFT difference
    const mcftDiff = currMCFT - prevMCFT;
    
    // Calculate inflow in cusecs
    const inflowCusecs = (mcftDiff * Math.pow(10, 6)) / timeDiffSeconds;
    
    document.getElementById('calculatorResult').innerHTML = `
        <h3 style="margin-bottom: 15px; color: #059669;">📊 Calculation Results</h3>
        <div style="display: grid; gap: 10px;">
            <p><strong>Time Difference:</strong> ${timeDiffHours.toFixed(2)} hours (${timeDiffSeconds.toFixed(0)} seconds)</p>
            <p><strong>MCFT Difference:</strong> ${mcftDiff.toFixed(2)} MCFT</p>
            <p><strong>Inflow Rate:</strong> <span style="font-size: 1.3rem; color: #2563eb;">${inflowCusecs.toFixed(2)} Cusecs</span></p>
        </div>
        <div style="margin-top: 15px; padding: 10px; background: #fef3c7; border-radius: 4px; font-size: 0.9rem;">
            <strong>Formula:</strong> (${mcftDiff.toFixed(2)} × 10⁶) ÷ ${timeDiffSeconds.toFixed(0)} = ${inflowCusecs.toFixed(2)} cusecs
        </div>
    `;
}

// Set default date and time to current
function setDefaultDateTime() {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().slice(0, 5);
    
    const currDateTimeInput = document.getElementById('currDateTime');
    if (currDateTimeInput) {
        currDateTimeInput.value = `${dateStr}T${timeStr}`;
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadLatestStatus();
    loadRecentEntries();
    setDefaultDateTime();
    
    // Refresh data every 30 seconds
    setInterval(() => {
        loadLatestStatus();
        loadRecentEntries();
    }, 30000);
});
