const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Redirect root to index.html
app.get('/', (req, res) => {
    res.redirect('/index.html');
});

// Excel file path
const excelFilePath = path.join(__dirname, 'data', 'dam_data.xlsx');

// Initialize Excel file if it doesn't exist
function initializeExcelFile() {
    const dataDir = path.join(__dirname, 'data');
    
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir);
    }

    if (!fs.existsSync(excelFilePath)) {
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.json_to_sheet([]);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Dam Data');
        XLSX.writeFile(workbook, excelFilePath);
        console.log('Excel file initialized');
    }
}

// Read data from Excel
function readExcelData() {
    try {
        const workbook = XLSX.readFile(excelFilePath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet);
        return data;
    } catch (error) {
        console.error('Error reading Excel file:', error);
        return [];
    }
}

// Write data to Excel
function writeExcelData(data) {
    try {
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Dam Data');
        XLSX.writeFile(workbook, excelFilePath);
        return true;
    } catch (error) {
        console.error('Error writing to Excel file:', error);
        return false;
    }
}

// Calculate inflow in cusecs
function calculateInflowCusecs(currentMCFT, previousMCFT, currentDateTime, previousDateTime) {
    const mcftDifference = currentMCFT - previousMCFT;
    
    // Calculate time difference in seconds
    const timeDiffMs = new Date(currentDateTime) - new Date(previousDateTime);
    const timeDiffSeconds = timeDiffMs / 1000;
    
    // Formula: (difference in MCFT * 10^6) / time difference in seconds
    const inflowCusecs = (mcftDifference * Math.pow(10, 6)) / timeDiffSeconds;
    
    return {
        inflowCusecs: parseFloat(inflowCusecs.toFixed(2)),
        timeDiffHours: parseFloat((timeDiffSeconds / 3600).toFixed(2)),
        mcftDifference: parseFloat(mcftDifference.toFixed(2))
    };
}

// API Routes

// Get all data
app.get('/api/data', (req, res) => {
    const data = readExcelData();
    res.json(data);
});

// Add new entry
app.post('/api/data', (req, res) => {
    const { date, time, waterLevel, mcft } = req.body;
    
    if (!date || !time || waterLevel === undefined || mcft === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const data = readExcelData();
    
    // Combine date and time
    const dateTime = `${date} ${time}`;
    
    let inflowCusecs = 0;
    let timeDiffHours = 0;
    let mcftDifference = 0;

    // Calculate inflow if there's previous data
    if (data.length > 0) {
        const previousEntry = data[data.length - 1];
        const calculation = calculateInflowCusecs(
            parseFloat(mcft),
            parseFloat(previousEntry.mcft),
            dateTime,
            previousEntry.dateTime
        );
        
        inflowCusecs = calculation.inflowCusecs;
        timeDiffHours = calculation.timeDiffHours;
        mcftDifference = calculation.mcftDifference;
    }

    const newEntry = {
        id: data.length + 1,
        date,
        time,
        dateTime,
        waterLevel: parseFloat(waterLevel),
        mcft: parseFloat(mcft),
        inflowCusecs,
        timeDiffHours,
        mcftDifference
    };

    data.push(newEntry);
    
    if (writeExcelData(data)) {
        res.json({ success: true, data: newEntry });
    } else {
        res.status(500).json({ error: 'Failed to save data' });
    }
});

// Update entry
app.put('/api/data/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { date, time, waterLevel, mcft } = req.body;
    
    const data = readExcelData();
    const index = data.findIndex(item => item.id === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'Entry not found' });
    }

    const dateTime = `${date} ${time}`;
    
    data[index] = {
        ...data[index],
        date,
        time,
        dateTime,
        waterLevel: parseFloat(waterLevel),
        mcft: parseFloat(mcft)
    };

    // Recalculate inflow for current and next entry
    if (index > 0) {
        const calculation = calculateInflowCusecs(
            data[index].mcft,
            data[index - 1].mcft,
            data[index].dateTime,
            data[index - 1].dateTime
        );
        
        data[index].inflowCusecs = calculation.inflowCusecs;
        data[index].timeDiffHours = calculation.timeDiffHours;
        data[index].mcftDifference = calculation.mcftDifference;
    }

    if (index < data.length - 1) {
        const calculation = calculateInflowCusecs(
            data[index + 1].mcft,
            data[index].mcft,
            data[index + 1].dateTime,
            data[index].dateTime
        );
        
        data[index + 1].inflowCusecs = calculation.inflowCusecs;
        data[index + 1].timeDiffHours = calculation.timeDiffHours;
        data[index + 1].mcftDifference = calculation.mcftDifference;
    }

    if (writeExcelData(data)) {
        res.json({ success: true, data: data[index] });
    } else {
        res.status(500).json({ error: 'Failed to update data' });
    }
});

// Delete entry
app.delete('/api/data/:id', (req, res) => {
    const id = parseInt(req.params.id);
    
    let data = readExcelData();
    const index = data.findIndex(item => item.id === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'Entry not found' });
    }

    data = data.filter(item => item.id !== id);
    
    // Recalculate IDs
    data = data.map((item, idx) => ({
        ...item,
        id: idx + 1
    }));

    // Recalculate inflow for entry after deleted one
    if (index < data.length && index > 0) {
        const calculation = calculateInflowCusecs(
            data[index].mcft,
            data[index - 1].mcft,
            data[index].dateTime,
            data[index - 1].dateTime
        );
        
        data[index].inflowCusecs = calculation.inflowCusecs;
        data[index].timeDiffHours = calculation.timeDiffHours;
        data[index].mcftDifference = calculation.mcftDifference;
    }

    if (writeExcelData(data)) {
        res.json({ success: true });
    } else {
        res.status(500).json({ error: 'Failed to delete data' });
    }
});

// Get latest entry
app.get('/api/data/latest', (req, res) => {
    const data = readExcelData();
    if (data.length > 0) {
        res.json(data[data.length - 1]);
    } else {
        res.json(null);
    }
});

// Initialize Excel file on server start
initializeExcelFile();

app.listen(PORT, () => {
    console.log(`Dam Management System server running on http://localhost:${PORT}`);
});
