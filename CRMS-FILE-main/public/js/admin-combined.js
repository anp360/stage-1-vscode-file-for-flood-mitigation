// API Base URL
const API_URL = 'http://localhost:3000/api';

let allData = [];
let waterLevelChart, mcftChart, inflowChart;

// ============= DATA ENTRY FUNCTIONS =============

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
        const data = await response.json();
        
        const tbody = document.getElementById('recentSubmissions');
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="no-data">No recent submissions</td></tr>';
            return;
        }
        
        // Show last 5 entries
        const recentData = data.slice(-5).reverse();
        
        tbody.innerHTML = recentData.map(entry => `
            <tr>
                <td>${entry.date}</td>
                <td>${entry.time}</td>
                <td>${entry.waterLevel} ft</td>
                <td>${entry.mcft} MCFT</td>
                <td><strong style="color: var(--cyan-bright);">${entry.inflowCusecs || 'N/A'}</strong> cusecs</td>
            </tr>
        `).join('');
    } catch (error) {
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
            document.getElementById('calculatedInflow').textContent = 'N/A (First entry)';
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
            showMessage('✅ Data entry submitted successfully! Inflow: ' + (result.data.inflowCusecs || 'N/A') + ' cusecs', 'success');
            document.getElementById('dataEntryForm').reset();
            document.getElementById('previewSection').style.display = 'none';
            setCurrentDateTime();
            loadRecentSubmissions();
            
            // Scroll to message
            document.getElementById('messageBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            showMessage('❌ Error submitting data: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Error submitting data:', error);
        showMessage('❌ Error submitting data. Please try again.', 'error');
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

// ============= DATA MANAGEMENT FUNCTIONS =============

// Load all data
async function loadData() {
    try {
        const response = await fetch(`${API_URL}/data`);
        allData = await response.json();
        displayData(allData);
    } catch (error) {
        console.error('Error loading data:', error);
        const tbody = document.getElementById('adminTableBody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="9" class="no-data">Error loading data</td></tr>';
        }
    }
}

// Display data in table
function displayData(data) {
    const tbody = document.getElementById('adminTableBody');
    if (!tbody) return;
    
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
            <td><strong style="color: var(--cyan-bright);">${entry.inflowCusecs || 'N/A'}</strong></td>
            <td>
                <button onclick="editEntry(${entry.id})" class="btn btn-warning" style="padding: 6px 12px; margin-right: 5px;">Edit</button>
                <button onclick="deleteEntry(${entry.id})" class="btn btn-danger" style="padding: 6px 12px;">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Search data
function searchData() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.toLowerCase();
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

// Export data to CSV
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

// Import data from Excel
async function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    const importMessageEl = document.getElementById('importMessage');
    importMessageEl.textContent = '⏳ Processing Excel file...';
    importMessageEl.className = 'message-box';

    try {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        
        // Get the first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        if (jsonData.length === 0) {
            importMessageEl.textContent = '❌ No data found in Excel file';
            importMessageEl.className = 'message-box error';
            return;
        }

        // Process each row
        let successCount = 0;
        let errorCount = 0;
        const errors = [];

        for (let i = 0; i < jsonData.length; i++) {
            const row = jsonData[i];
            
            // Extract data - support multiple column name formats
            const date = row['Date'] || row['date'] || row['DATE'];
            const time = row['Time'] || row['time'] || row['TIME'];
            const waterLevel = row['Water Level'] || row['Water Level (ft)'] || row['waterLevel'] || row['water_level'];
            const mcft = row['MCFT'] || row['mcft'] || row['Volume'];

            // Validate required fields
            if (!date || !time || waterLevel === undefined || mcft === undefined) {
                errorCount++;
                errors.push(`Row ${i + 2}: Missing required fields (Date, Time, Water Level, MCFT)`);
                continue;
            }

            // Format date if needed
            let formattedDate = date;
            if (typeof date === 'number') {
                // Excel date number
                const excelDate = XLSX.SSF.parse_date_code(date);
                formattedDate = `${excelDate.y}-${String(excelDate.m).padStart(2, '0')}-${String(excelDate.d).padStart(2, '0')}`;
            }

            // Send to server
            try {
                const response = await fetch(`${API_URL}/data`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        date: formattedDate,
                        time: time,
                        waterLevel: parseFloat(waterLevel),
                        mcft: parseFloat(mcft)
                    })
                });

                const result = await response.json();
                
                if (result.success) {
                    successCount++;
                } else {
                    errorCount++;
                    errors.push(`Row ${i + 2}: ${result.error || 'Unknown error'}`);
                }
            } catch (err) {
                errorCount++;
                errors.push(`Row ${i + 2}: ${err.message}`);
            }
        }

        // Show results
        let message = `✅ Import completed!\n${successCount} entries added successfully`;
        if (errorCount > 0) {
            message += `\n❌ ${errorCount} entries failed`;
            if (errors.length > 0) {
                message += '\n\nErrors:\n' + errors.slice(0, 5).join('\n');
                if (errors.length > 5) {
                    message += `\n... and ${errors.length - 5} more errors`;
                }
            }
        }

        importMessageEl.textContent = message;
        importMessageEl.className = errorCount === 0 ? 'message-box success' : 'message-box warning';
        
        // Refresh the data table
        setTimeout(() => {
            loadData();
            importMessageEl.className = 'message-box';
        }, 5000);

    } catch (error) {
        console.error('Error importing Excel:', error);
        importMessageEl.textContent = `❌ Error importing Excel file: ${error.message}`;
        importMessageEl.className = 'message-box error';
    }

    // Reset file input
    event.target.value = '';
}

// Download Excel template
function downloadTemplate() {
    // Create sample data
    const templateData = [
        {
            'Date': '2025-01-01',
            'Time': '10:00',
            'Water Level (ft)': 80,
            'MCFT': 1500
        },
        {
            'Date': '2025-01-01',
            'Time': '18:00',
            'Water Level (ft)': 82,
            'MCFT': 1520
        }
    ];

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(templateData);
    
    // Set column widths
    ws['!cols'] = [
        { wch: 12 },  // Date
        { wch: 10 },  // Time
        { wch: 18 },  // Water Level
        { wch: 10 }   // MCFT
    ];

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');

    // Download
    XLSX.writeFile(wb, 'dam_data_import_template.xlsx');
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

// ============= VISUALIZATION FUNCTIONS =============

// Load and visualize data
async function loadVisualizationData() {
    try {
        const response = await fetch(`${API_URL}/data`);
        const data = await response.json();
        
        if (data.length === 0) {
            console.log('No data available for visualization');
            return;
        }
        
        // Prepare data for charts
        const labels = data.map(entry => `${entry.date} ${entry.time}`);
        const waterLevels = data.map(entry => entry.waterLevel);
        const mcftValues = data.map(entry => entry.mcft);
        const inflowValues = data.map(entry => entry.inflowCusecs || 0);
        
        // Create charts
        createWaterLevelChart(labels, waterLevels);
        createMCFTChart(labels, mcftValues);
        createInflowChart(labels, inflowValues);
        
        // Update statistics
        updateStatistics(data);
    } catch (error) {
        console.error('Error loading visualization data:', error);
    }
}

// Create water level chart
function createWaterLevelChart(labels, data) {
    const ctx = document.getElementById('waterLevelChart');
    if (!ctx) return;
    
    if (waterLevelChart) {
        waterLevelChart.destroy();
    }
    
    waterLevelChart = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Water Level (ft)',
                data: data,
                borderColor: '#06b6d4',
                backgroundColor: 'rgba(6, 182, 212, 0.2)',
                tension: 0.4,
                fill: true,
                borderWidth: 3,
                pointBackgroundColor: '#06b6d4',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#e2e8f0', font: { size: 14, weight: 'bold' } }
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 58, 76, 0.95)',
                    titleColor: '#06b6d4',
                    bodyColor: '#e2e8f0',
                    borderColor: '#06b6d4',
                    borderWidth: 1
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    title: { display: true, text: 'Water Level (feet)', color: '#06b6d4' },
                    ticks: { color: '#94a3b8' },
                    grid: { color: 'rgba(61, 90, 109, 0.3)' }
                },
                x: {
                    title: { display: true, text: 'Date & Time', color: '#06b6d4' },
                    ticks: { maxRotation: 45, minRotation: 45, color: '#94a3b8' },
                    grid: { color: 'rgba(61, 90, 109, 0.3)' }
                }
            }
        }
    });
}

// Create MCFT chart
function createMCFTChart(labels, data) {
    const ctx = document.getElementById('mcftChart');
    if (!ctx) return;
    
    if (mcftChart) {
        mcftChart.destroy();
    }
    
    mcftChart = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'MCFT',
                data: data,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                tension: 0.4,
                fill: true,
                borderWidth: 3,
                pointBackgroundColor: '#10b981',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: '#e2e8f0', font: { size: 14, weight: 'bold' } } },
                tooltip: {
                    backgroundColor: 'rgba(30, 58, 76, 0.95)',
                    titleColor: '#10b981',
                    bodyColor: '#e2e8f0',
                    borderColor: '#10b981',
                    borderWidth: 1
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    title: { display: true, text: 'MCFT', color: '#10b981' },
                    ticks: { color: '#94a3b8' },
                    grid: { color: 'rgba(61, 90, 109, 0.3)' }
                },
                x: {
                    ticks: { maxRotation: 45, minRotation: 45, color: '#94a3b8' },
                    grid: { color: 'rgba(61, 90, 109, 0.3)' }
                }
            }
        }
    });
}

// Create inflow chart
function createInflowChart(labels, data) {
    const ctx = document.getElementById('inflowChart');
    if (!ctx) return;
    
    if (inflowChart) {
        inflowChart.destroy();
    }
    
    inflowChart = new Chart(ctx.getContext('2d'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Inflow (Cusecs)',
                data: data,
                backgroundColor: 'rgba(139, 92, 246, 0.7)',
                borderColor: '#8b5cf6',
                borderWidth: 2,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: '#e2e8f0', font: { size: 14, weight: 'bold' } } },
                tooltip: {
                    backgroundColor: 'rgba(30, 58, 76, 0.95)',
                    titleColor: '#8b5cf6',
                    bodyColor: '#e2e8f0',
                    borderColor: '#8b5cf6',
                    borderWidth: 1
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Inflow (Cusecs)', color: '#8b5cf6' },
                    ticks: { color: '#94a3b8' },
                    grid: { color: 'rgba(61, 90, 109, 0.3)' }
                },
                x: {
                    ticks: { maxRotation: 45, minRotation: 45, color: '#94a3b8' },
                    grid: { color: 'rgba(61, 90, 109, 0.3)' }
                }
            }
        }
    });
}

// Update statistics
function updateStatistics(data) {
    const inflowValues = data.map(entry => entry.inflowCusecs || 0).filter(val => val > 0);
    const waterLevelValues = data.map(entry => entry.waterLevel || 0);
    
    const totalEntriesEl = document.getElementById('totalEntries');
    const avgInflowEl = document.getElementById('avgInflow');
    const maxInflowEl = document.getElementById('maxInflow');
    const minInflowEl = document.getElementById('minInflow');
    const avgWaterLevelEl = document.getElementById('avgWaterLevel');
    const currentTrendEl = document.getElementById('currentTrend');
    
    if (totalEntriesEl) totalEntriesEl.textContent = data.length;
    
    if (inflowValues.length === 0) {
        if (avgInflowEl) avgInflowEl.textContent = 'N/A';
        if (maxInflowEl) maxInflowEl.textContent = 'N/A';
        if (minInflowEl) minInflowEl.textContent = 'N/A';
    } else {
        const avgInflow = inflowValues.reduce((a, b) => a + b, 0) / inflowValues.length;
        const maxInflow = Math.max(...inflowValues);
        const minInflow = Math.min(...inflowValues);
        
        if (avgInflowEl) avgInflowEl.textContent = `${avgInflow.toFixed(2)} cusecs`;
        if (maxInflowEl) maxInflowEl.textContent = `${maxInflow.toFixed(2)} cusecs`;
        if (minInflowEl) minInflowEl.textContent = `${minInflow.toFixed(2)} cusecs`;
    }
    
    if (waterLevelValues.length > 0 && avgWaterLevelEl) {
        const avgWaterLevel = waterLevelValues.reduce((a, b) => a + b, 0) / waterLevelValues.length;
        avgWaterLevelEl.textContent = `${avgWaterLevel.toFixed(2)} ft`;
    }
    
    if (data.length >= 2 && currentTrendEl) {
        const recent = data[data.length - 1].mcft;
        const previous = data[data.length - 2].mcft;
        const trend = recent > previous ? '📈 Rising' : recent < previous ? '📉 Falling' : '➡️ Stable';
        currentTrendEl.textContent = trend;
    }
}

// ============= INITIALIZATION =============

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    setCurrentDateTime();
    loadRecentSubmissions();
    loadData();
});
