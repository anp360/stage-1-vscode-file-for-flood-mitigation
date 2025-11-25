// API Base URL
const API_URL = 'http://localhost:3000/api';

// Maximum capacity in MCFT (Chembarambakkam Reservoir)
const MAX_CAPACITY_MCFT = 3645; // Full capacity


// Load and display reservoir data
async function loadReservoirData() {
    try {
        const response = await fetch(`${API_URL}/data/latest`);
        const latest = await response.json();
        if (!latest) {
            updateEmptyState();
            return;
        }
        updateCurrentStatus(latest);
        updateReservoirSVG(latest);
        document.getElementById('lastUpdated').textContent = `${latest.date} at ${latest.time}`;
    } catch (error) {
        console.error('Error loading reservoir data:', error);
        updateEmptyState();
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

// Update on slider change (for demo/manual override)
document.addEventListener('DOMContentLoaded', () => {
    loadReservoirData();
    const slider = document.getElementById('levelSlider');
    if (slider) {
        slider.addEventListener('input', (e) => {
            const percent = parseInt(e.target.value, 10);
            const percentLabel = document.getElementById('percentLabel');
            const sliderValue = document.getElementById('sliderValue');
            if (percentLabel) percentLabel.textContent = percent + '%';
            if (sliderValue) sliderValue.textContent = percent + '%';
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
        });
    }
});

// Update current status display
function updateCurrentStatus(latest) {
    document.getElementById('currentDate').textContent = `${latest.date}, ${latest.time}`;
    document.getElementById('currentWaterLevel').textContent = `${latest.waterLevel} ft`;
    document.getElementById('currentVolume').textContent = `${latest.mcft} mcft`;
    document.getElementById('currentInflow').textContent = latest.inflowCusecs 
        ? `${latest.inflowCusecs} cusecs` 
        : 'N/A';
    
    const capacityPercent = ((latest.mcft / MAX_CAPACITY_MCFT) * 100).toFixed(1);
    document.getElementById('currentCapacity').textContent = `${capacityPercent}%`;
}

// Update water tank visualization
function updateWaterTank(latest) {
    const currentMCFT = latest.mcft || 0;
    const capacityPercent = ((currentMCFT / MAX_CAPACITY_MCFT) * 100).toFixed(1);
    
    // Update water level height with animation
    const waterLevelEl = document.getElementById('waterLevel');
    const capacityLabelEl = document.getElementById('capacityLabel');
    const tankVolumeDisplay = document.getElementById('tankVolumeDisplay');
    
    if (waterLevelEl) {
        waterLevelEl.style.height = `${Math.min(capacityPercent, 100)}%`;
    }
    
    // Remove "No Data Available" and show percentage when data is present
    if (capacityLabelEl) {
        if (currentMCFT > 0) {
            capacityLabelEl.textContent = `${capacityPercent}% Full`;
            capacityLabelEl.style.display = 'block';
        } else {
            capacityLabelEl.style.display = 'none';
        }
    }
    
    if (tankVolumeDisplay) {
        tankVolumeDisplay.textContent = `${currentMCFT.toLocaleString()} mcft`;
    }
    
    // Create tank markers (showing volume levels)
    const markersEl = document.getElementById('tankMarkers');
    if (markersEl) {
        markersEl.innerHTML = '';
        const markerLevels = [0, 25, 50, 75, 100];
        markerLevels.forEach(level => {
            const marker = document.createElement('div');
            marker.className = 'marker';
            marker.style.bottom = `${level}%`;
            const mcftValue = (MAX_CAPACITY_MCFT * level / 100).toFixed(0);
            marker.innerHTML = `<span>${mcftValue}</span>`;
            markersEl.appendChild(marker);
        });
    }
    
    // Update reservoir status badge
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
function updateInflowGauge(latest) {
    const inflow = latest.inflowCusecs || 0;
    
    // Calculate gauge percentage (max 1000 cusecs for visualization)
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
    
    // Update time since last update and MCFT change
    const timeSinceUpdateEl = document.getElementById('timeSinceUpdate');
    const mcftChangeEl = document.getElementById('mcftChange');
    
    if (timeSinceUpdateEl && latest.timeDiffHours) {
        timeSinceUpdateEl.textContent = `${latest.timeDiffHours} hrs`;
    } else if (timeSinceUpdateEl) {
        timeSinceUpdateEl.textContent = 'N/A';
    }
    
    if (mcftChangeEl && latest.mcftDifference) {
        const sign = latest.mcftDifference > 0 ? '+' : '';
        mcftChangeEl.textContent = `${sign}${latest.mcftDifference} mcft`;
        mcftChangeEl.style.color = latest.mcftDifference > 0 ? 'var(--success-color)' : 'var(--danger-color)';
    } else if (mcftChangeEl) {
        mcftChangeEl.textContent = 'N/A';
    }
}

// Update empty state
function updateEmptyState() {
    document.getElementById('currentDate').textContent = 'No data';
    document.getElementById('currentWaterLevel').textContent = '- ft';
    document.getElementById('currentVolume').textContent = '- mcft';
    document.getElementById('currentInflow').textContent = '- cusecs';
    document.getElementById('currentCapacity').textContent = '-%';
    
    // Hide capacity label when no data
    const capacityLabelEl = document.getElementById('capacityLabel');
    if (capacityLabelEl) {
        capacityLabelEl.style.display = 'none';
    }
    
    document.getElementById('tankVolumeDisplay').textContent = '0 mcft';
    document.getElementById('gaugeValue').textContent = '0.00';
    document.getElementById('lastUpdated').textContent = 'Never';
    document.getElementById('timeSinceUpdate').textContent = '-';
    document.getElementById('mcftChange').textContent = '-';
    
    // Set water level to 0
    const waterLevelEl = document.getElementById('waterLevel');
    if (waterLevelEl) {
        waterLevelEl.style.height = '0%';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadReservoirData();
    
    // Auto-refresh every 5 seconds for faster updates
    setInterval(loadReservoirData, 5000);
});
