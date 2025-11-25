// API Base URL
const API_URL = 'http://localhost:3000/api';

let waterLevelChart, mcftChart, inflowChart;

// Maximum capacity in MCFT (Chembarambakkam Reservoir)
const MAX_CAPACITY_MCFT = 3645; // Full capacity of Chembarambakkam reservoir

// Load and visualize data
async function loadVisualizationData() {
    try {
        const response = await fetch(`${API_URL}/data`);
        const data = await response.json();
        // Debug output
        const debugEl = document.getElementById('debugData');
        if (debugEl) {
            if (data.length === 0) {
                debugEl.textContent = 'No data loaded from backend.';
            } else {
                debugEl.textContent = JSON.stringify(data, null, 2);
            }
        }
        // Recent submissions table
        const recentTable = document.getElementById('recentSubmissions');
        if (recentTable) {
            if (data.length === 0) {
                recentTable.innerHTML = '<tr><td colspan="5" class="no-data">No recent submissions</td></tr>';
            } else {
                const recentData = data.slice(-5).reverse();
                recentTable.innerHTML = recentData.map(entry => `
                    <tr>
                        <td>${entry.date}</td>
                        <td>${entry.time}</td>
                        <td>${entry.waterLevel} ft</td>
                        <td>${entry.mcft} MCFT</td>
                        <td>${entry.inflowCusecs || 'N/A'} cusecs</td>
                    </tr>
                `).join('');
            }
        }
        if (data.length === 0) {
            console.log('No data available for visualization');
            updateEmptyState();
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
        updateCurrentStatus(data);
        // Update water tank visualization
        updateReservoirSVG(data[data.length - 1]);
        // Update circular gauge
        updateInflowGauge(data);
        // Update last updated time
        const latest = data[data.length - 1];
        const lastUpdatedEl = document.getElementById('lastUpdated');
        if (lastUpdatedEl) {
            lastUpdatedEl.textContent = `${latest.date} at ${latest.time}`;
        }
    } catch (error) {
        console.error('Error loading visualization data:', error);
    }
}

// Update SVG structure with latest data
function updateReservoirSVG(latest) {
    // Water percent calculation
    const percent = latest.mcft && MAX_CAPACITY_MCFT ? Math.round((latest.mcft / MAX_CAPACITY_MCFT) * 100) : 0;
    // Update percent label
    const percentLabel = document.getElementById('percentLabel');
    if (percentLabel) percentLabel.textContent = percent + '%';
    // Update slider and value
    const slider = document.getElementById('levelSlider');
    const sliderValue = document.getElementById('sliderValue');
    if (slider) slider.value = percent;
    if (sliderValue) sliderValue.textContent = percent + '%';
    // Update SVG water fill and line
    const waterFill = document.getElementById('waterFill');
    const waterLine = document.getElementById('waterLine');
    if (waterFill && waterLine) {
        const minY = 340;
        const maxY = 140;
        const surfaceY = minY - (percent / 100) * (minY - maxY);
        waterFill.setAttribute('y', surfaceY);
        waterFill.setAttribute('height', minY - surfaceY);
        waterLine.setAttribute('y1', surfaceY);
        waterLine.setAttribute('y2', surfaceY);
    }
}

// Update water tank visualization
function updateWaterTank(data) {
    if (data.length === 0) return;
    
    const latest = data[data.length - 1];
    const currentMCFT = latest.mcft || 0;
    const capacityPercent = ((currentMCFT / MAX_CAPACITY_MCFT) * 100).toFixed(1);
    
    // Update water level height
    const waterLevelEl = document.getElementById('waterLevel');
    const capacityLabelEl = document.getElementById('capacityLabel');
    const capacityEl = document.getElementById('currentCapacity');
    
    if (waterLevelEl) {
        waterLevelEl.style.height = `${Math.min(capacityPercent, 100)}%`;
    }
    
    if (capacityLabelEl) {
        capacityLabelEl.textContent = `${capacityPercent}% Full`;
    }
    
    if (capacityEl) {
        capacityEl.textContent = `${capacityPercent}%`;
    }
    
    // Create tank markers
    const markersEl = document.getElementById('tankMarkers');
    if (markersEl) {
        markersEl.innerHTML = '';
        const markerLevels = [0, 25, 50, 75, 100];
        markerLevels.forEach(level => {
            const marker = document.createElement('div');
            marker.className = 'marker';
            marker.style.bottom = `${level}%`;
            marker.innerHTML = `<span>${(MAX_CAPACITY_MCFT * level / 100).toFixed(0)} mcft</span>`;
            markersEl.appendChild(marker);
        });
    }
    
    // Update reservoir status
    const statusEl = document.getElementById('reservoirStatus');
    if (statusEl) {
        if (capacityPercent > 80) {
            statusEl.textContent = 'High';
            statusEl.className = 'status-badge danger';
        } else if (capacityPercent > 50) {
            statusEl.textContent = 'Normal';
            statusEl.className = 'status-badge';
        } else if (capacityPercent > 25) {
            statusEl.textContent = 'Low';
            statusEl.className = 'status-badge warning';
        } else {
            statusEl.textContent = 'Critical';
            statusEl.className = 'status-badge danger';
        }
    }
}

// Update circular gauge for inflow
function updateInflowGauge(data) {
    if (data.length === 0) return;
    
    const latest = data[data.length - 1];
    const inflow = latest.inflowCusecs || 0;
    
    // Calculate gauge percentage (assuming max 1000 cusecs for display)
    const maxInflowForGauge = 1000;
    const gaugePercent = Math.min((inflow / maxInflowForGauge) * 100, 100);
    
    const gaugeCircle = document.querySelector('.gauge-circle');
    const gaugeValue = document.getElementById('gaugeValue');
    
    if (gaugeCircle) {
        gaugeCircle.style.setProperty('--gauge-percent', gaugePercent);
    }
    
    if (gaugeValue) {
        gaugeValue.textContent = inflow.toFixed(2);
    }
}

// Update empty state
function updateEmptyState() {
    const capacityLabel = document.getElementById('capacityLabel');
    if (capacityLabel) {
        capacityLabel.textContent = 'No Data';
    }
}

// Create water level chart
function createWaterLevelChart(labels, data) {
    const ctx = document.getElementById('waterLevelChart').getContext('2d');
    
    if (waterLevelChart) {
        waterLevelChart.destroy();
    }
    
    waterLevelChart = new Chart(ctx, {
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
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#e2e8f0',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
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
                    title: {
                        display: true,
                        text: 'Water Level (feet)',
                        color: '#06b6d4',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(61, 90, 109, 0.3)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Date & Time',
                        color: '#06b6d4',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(61, 90, 109, 0.3)'
                    }
                }
            }
        }
    });
}

// Create MCFT chart
function createMCFTChart(labels, data) {
    const ctx = document.getElementById('mcftChart').getContext('2d');
    
    if (mcftChart) {
        mcftChart.destroy();
    }
    
    mcftChart = new Chart(ctx, {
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
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#e2e8f0',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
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
                    title: {
                        display: true,
                        text: 'MCFT (Million Cubic Feet)',
                        color: '#10b981',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(61, 90, 109, 0.3)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Date & Time',
                        color: '#10b981',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(61, 90, 109, 0.3)'
                    }
                }
            }
        }
    });
}

// Create inflow chart
function createInflowChart(labels, data) {
    const ctx = document.getElementById('inflowChart').getContext('2d');
    
    if (inflowChart) {
        inflowChart.destroy();
    }
    
    inflowChart = new Chart(ctx, {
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
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#e2e8f0',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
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
                    title: {
                        display: true,
                        text: 'Inflow (Cusecs)',
                        color: '#8b5cf6',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(61, 90, 109, 0.3)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Date & Time',
                        color: '#8b5cf6',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(61, 90, 109, 0.3)'
                    }
                }
            }
        }
    });
}

// Update statistics
function updateStatistics(data) {
    const inflowValues = data.map(entry => entry.inflowCusecs || 0).filter(val => val > 0);
    const waterLevelValues = data.map(entry => entry.waterLevel || 0);
    
    if (inflowValues.length === 0) {
        document.getElementById('avgInflow').textContent = 'N/A';
        document.getElementById('maxInflow').textContent = 'N/A';
        document.getElementById('minInflow').textContent = 'N/A';
    } else {
        const avgInflow = inflowValues.reduce((a, b) => a + b, 0) / inflowValues.length;
        const maxInflow = Math.max(...inflowValues);
        const minInflow = Math.min(...inflowValues);
        
        document.getElementById('avgInflow').textContent = `${avgInflow.toFixed(2)} cusecs`;
        document.getElementById('maxInflow').textContent = `${maxInflow.toFixed(2)} cusecs`;
        document.getElementById('minInflow').textContent = `${minInflow.toFixed(2)} cusecs`;
    }
    
    // Average water level
    if (waterLevelValues.length > 0) {
        const avgWaterLevel = waterLevelValues.reduce((a, b) => a + b, 0) / waterLevelValues.length;
        const avgWaterLevelEl = document.getElementById('avgWaterLevel');
        if (avgWaterLevelEl) {
            avgWaterLevelEl.textContent = `${avgWaterLevel.toFixed(2)} ft`;
        }
    }
    
    // Trend calculation
    if (data.length >= 2) {
        const recent = data[data.length - 1].mcft;
        const previous = data[data.length - 2].mcft;
        const trend = recent > previous ? '📈 Rising' : recent < previous ? '📉 Falling' : '➡️ Stable';
        const trendEl = document.getElementById('currentTrend');
        if (trendEl) {
            trendEl.textContent = trend;
        }
    }
    
    document.getElementById('totalEntries').textContent = data.length;
}

// Update current status
function updateCurrentStatus(data) {
    if (data.length === 0) {
        document.getElementById('currentWaterLevel').textContent = 'N/A';
        document.getElementById('currentMCFT').textContent = 'N/A';
        document.getElementById('currentInflow').textContent = 'N/A';
        
        const currentDateEl = document.getElementById('currentDate');
        const currentVolumeEl = document.getElementById('currentVolume');
        if (currentDateEl) currentDateEl.textContent = 'N/A';
        if (currentVolumeEl) currentVolumeEl.textContent = 'N/A';
        return;
    }
    
    const latest = data[data.length - 1];
    document.getElementById('currentWaterLevel').textContent = `${latest.waterLevel} ft`;
    
    const currentMCFTEl = document.getElementById('currentMCFT');
    const currentVolumeEl = document.getElementById('currentVolume');
    
    if (currentMCFTEl) {
        currentMCFTEl.textContent = `${latest.mcft} MCFT`;
    }
    if (currentVolumeEl) {
        currentVolumeEl.textContent = `${latest.mcft} mcft`;
    }
    
    document.getElementById('currentInflow').textContent = latest.inflowCusecs 
        ? `${latest.inflowCusecs} cusecs`
        : 'N/A';
        
    const currentDateEl = document.getElementById('currentDate');
    if (currentDateEl) {
        currentDateEl.textContent = `${latest.date}, ${latest.time}`;
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadVisualizationData();
    
    // Refresh data every 60 seconds
    setInterval(loadVisualizationData, 60000);
});
