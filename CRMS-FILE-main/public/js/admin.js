// API Base URL
const API_URL = 'http://localhost:3000/api';

let allData = [];

// Load all data
async function loadData() {
    try {
        const response = await fetch(`${API_URL}/data`);
        allData = await response.json();
        displayData(allData);
    } catch (error) {
        console.error('Error loading data:', error);
        document.getElementById('adminTableBody').innerHTML = 
            '<tr><td colspan="9" class="no-data">Error loading data</td></tr>';
    }
}

// Display data in table
function displayData(data) {
    const tbody = document.getElementById('adminTableBody');
    
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="no-data">No data available</td></tr>';
        return;
    }
    
    tbody.innerHTML = data.map(entry => `
        <tr>
            <td>${entry.id}</td>
            <td>${entry.date}</td>
            <td>${entry.time}</td>
            <td>${entry.waterLevel}</td>
            <td>${entry.mcft}</td>
            <td>${entry.timeDiffHours || 'N/A'}</td>
            <td>${entry.mcftDifference || 'N/A'}</td>
            <td>${entry.inflowCusecs || 'N/A'}</td>
            <td>
                <button onclick="editEntry(${entry.id})" class="btn btn-warning" style="padding: 6px 12px; margin-right: 5px;">Edit</button>
                <button onclick="deleteEntry(${entry.id})" class="btn btn-danger" style="padding: 6px 12px;">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Search data
function searchData() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filteredData = allData.filter(entry => 
        entry.date.toLowerCase().includes(searchTerm) ||
        entry.time.toLowerCase().includes(searchTerm) ||
        entry.waterLevel.toString().includes(searchTerm) ||
        entry.mcft.toString().includes(searchTerm)
    );
    displayData(filteredData);
}

// Refresh data
async function refreshData() {
    await loadData();
    alert('Data refreshed successfully!');
}

// Export data to Excel
async function exportData() {
    try {
        const response = await fetch(`${API_URL}/data`);
        const data = await response.json();
        
        if (data.length === 0) {
            alert('No data to export');
            return;
        }
        
        // Create CSV content
        const headers = ['ID', 'Date', 'Time', 'Water Level (ft)', 'MCFT', 'Time Diff (hrs)', 'MCFT Diff', 'Inflow (Cusecs)'];
        const csvContent = [
            headers.join(','),
            ...data.map(entry => [
                entry.id,
                entry.date,
                entry.time,
                entry.waterLevel,
                entry.mcft,
                entry.timeDiffHours || '',
                entry.mcftDifference || '',
                entry.inflowCusecs || ''
            ].join(','))
        ].join('\n');
        
        // Download CSV
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dam_data_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error exporting data:', error);
        alert('Error exporting data');
    }
}

// Edit entry
function editEntry(id) {
    const entry = allData.find(e => e.id === id);
    if (!entry) return;
    
    document.getElementById('editId').value = entry.id;
    document.getElementById('editDate').value = entry.date;
    document.getElementById('editTime').value = entry.time;
    document.getElementById('editWaterLevel').value = entry.waterLevel;
    document.getElementById('editMCFT').value = entry.mcft;
    
    document.getElementById('editModal').style.display = 'block';
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
}

// Handle edit form submission
document.getElementById('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const date = document.getElementById('editDate').value;
    const time = document.getElementById('editTime').value;
    const waterLevel = document.getElementById('editWaterLevel').value;
    const mcft = document.getElementById('editMCFT').value;
    
    try {
        const response = await fetch(`${API_URL}/data/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ date, time, waterLevel, mcft })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('Entry updated successfully!');
            closeEditModal();
            loadData();
        } else {
            alert('Error updating entry: ' + (result.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error updating entry:', error);
        alert('Error updating entry');
    }
});

// Delete entry
async function deleteEntry(id) {
    if (!confirm('Are you sure you want to delete this entry?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/data/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('Entry deleted successfully!');
            loadData();
        } else {
            alert('Error deleting entry: ' + (result.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error deleting entry:', error);
        alert('Error deleting entry');
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeEditModal();
    }
}

// Initialize

// Handle admin data entry form submission
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    const adminForm = document.getElementById('adminDataEntryForm');
    if (adminForm) {
        adminForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const date = document.getElementById('entryDate').value;
            const time = document.getElementById('entryTime').value;
            const waterLevel = document.getElementById('waterLevel').value;
            const mcft = document.getElementById('mcft').value;
            const messageBox = document.getElementById('adminMessageBox');
            try {
                const response = await fetch(`${API_URL}/data`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ date, time, waterLevel, mcft })
                });
                const result = await response.json();
                if (result.success) {
                    messageBox.textContent = 'Entry submitted successfully!';
                    messageBox.className = 'message-box success';
                    adminForm.reset();
                    loadData();
                } else {
                    messageBox.textContent = 'Error: ' + (result.error || 'Unknown error');
                    messageBox.className = 'message-box error';
                }
            } catch (error) {
                messageBox.textContent = 'Error submitting entry.';
                messageBox.className = 'message-box error';
            }
        });
    }
});
