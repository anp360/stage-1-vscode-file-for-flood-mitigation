# 🌊 Dam Management System

A comprehensive web-based dam management system with water level calculator using **Cusecs** and **MCFT (Million Cubic Feet)**.

## 📋 Features

- **Public Landing Page**: Real-time reservoir visualization with water tank and inflow gauge
- **Water Level Calculator**: Calculate inflow in cusecs using MCFT differences
- **Secure Login System**: Authentication required for official data entry
- **Admin Panel**: Comprehensive dashboard with data entry, management, and analytics
- **Data Visualization**: Charts and graphs for trend analysis (admin only)
- **Excel Integration**: All data stored in Excel format for easy export
- **Dynamic Time Calculation**: Automatically calculates time differences between readings (not fixed 24 hours)
- **Auto-refresh**: Public page updates every 5 seconds for real-time data

## 🔐 Login Credentials

**Default credentials for testing:**
- Username: `admin`
- Password: `dam2025`

*Note: In production, implement proper authentication with encrypted passwords and database storage.*

## 🧮 Formula

The system uses the following formula to calculate inflow:

```
Inflow (Cusecs) = (MCFT Difference × 10⁶) ÷ Time Difference (seconds)
```

**Example:**
- Previous reading: 1243 MCFT at 10:00 AM
- Current reading: 1261 MCFT at 4:00 PM
- Time difference: 6 hours = 21,600 seconds
- MCFT difference: 18 MCFT
- **Inflow = (18 × 1,000,000) ÷ 21,600 = 833.33 Cusecs**

## 🚀 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Steps

1. **Clone or navigate to the project directory**
   ```bash
   cd "c:\CRMS FINAL"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

## 📁 Project Structure

```
CRMS FINAL/
├── public/
│   ├── css/
│   │   └── style.css          # Main stylesheet
│   ├── js/
│   │   ├── main.js            # Dashboard functionality
│   │   ├── data-entry.js      # Data entry page logic
│   │   ├── admin.js           # Admin panel functions
│   │   └── visualization.js   # Charts and visualization
│   ├── index.html             # Landing page
│   ├── data-entry.html        # Data entry page
│   ├── admin.html             # Admin panel
│   └── visualization.html     # Visualization page
├── data/
│   └── dam_data.xlsx          # Excel database (auto-created)
├── server.js                  # Node.js backend server
├── package.json               # Project dependencies
└── README.md                  # This file
```

## 💻 Usage

### Dashboard
- View current water level status
- Quick inflow calculator for manual calculations
- Recent entries overview
- Formula explanation

### Data Entry
1. Select date and time of reading
2. Enter water level in feet (e.g., 13.46)
3. Enter MCFT value (e.g., 1261)
4. Click "Preview Calculation" to see computed values
5. Submit the entry

The system automatically:
- Calculates time difference from previous entry
- Computes MCFT difference
- Calculates inflow in cusecs
- Saves data to Excel file

### Admin Panel
- View all entries in a table
- Edit existing entries
- Delete entries
- Search by date
- Export data to CSV
- **Import data from Excel** (NEW!)
  - Click "Download Template" to get the Excel format
  - Fill in: Date, Time, Water Level (ft), MCFT
  - Click "Import Excel" and select your file
  - System automatically calculates inflow rates
  - Supports multiple entries at once

### Excel Import Format
The Excel file should have these columns:
- **Date**: Format YYYY-MM-DD (e.g., 2025-01-15)
- **Time**: Format HH:MM (e.g., 14:30)
- **Water Level (ft)**: Numeric value (e.g., 82.5)
- **MCFT**: Numeric value (e.g., 1520)

The system will automatically:
- Calculate time differences between entries
- Calculate MCFT differences
- Compute inflow rates in cusecs
- Validate all data before import

### Visualization
- Water level trends (line chart)
- MCFT trends (line chart)
- Inflow trends (bar chart)
- Statistical summary (average, max, min)
- Current status overview

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/data` | Get all data entries |
| POST | `/api/data` | Add new entry |
| PUT | `/api/data/:id` | Update entry |
| DELETE | `/api/data/:id` | Delete entry |
| GET | `/api/data/latest` | Get latest entry |

## 📊 Data Fields

Each entry contains:
- **ID**: Unique identifier
- **Date**: Date of reading
- **Time**: Time of reading
- **DateTime**: Combined date and time
- **Water Level**: Water level in feet
- **MCFT**: Million Cubic Feet
- **Time Diff (hrs)**: Hours since last reading
- **MCFT Difference**: MCFT change from previous reading
- **Inflow (Cusecs)**: Calculated inflow rate

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Data Storage**: Excel (xlsx library)
- **Visualization**: Chart.js
- **Styling**: Custom CSS with responsive design

## 📝 Notes

- The system uses **dynamic time calculation** - it doesn't assume 24 hours between readings
- First entry will have N/A for inflow (no previous data to compare)
- All calculations are automatic upon data entry
- Excel file is created automatically in the `data` folder
- Data persists between server restarts

## 🔒 Important Features

✅ **Dynamic Time Intervals**: Works with any time gap (6 hours, 12 hours, etc.)  
✅ **Automatic Calculations**: No manual computation needed  
✅ **Real-time Updates**: Dashboard refreshes every 30 seconds  
✅ **Excel Export**: Easy data export from admin panel  
✅ **Responsive Design**: Works on desktop, tablet, and mobile  

## 🆘 Troubleshooting

**Server won't start:**
- Make sure port 3000 is not in use
- Check that all dependencies are installed (`npm install`)

**Data not saving:**
- Ensure the `data` folder has write permissions
- Check server console for errors

**Charts not displaying:**
- Verify internet connection (Chart.js loaded from CDN)
- Check browser console for JavaScript errors

## 📧 Support

For issues or questions, please check the server console logs for detailed error messages.

## 📄 License

ISC License - Free to use and modify

---

**© 2025 Dam Management System. All rights reserved.**
