# Dam Management System - Project Instructions

## Project Overview
This is a comprehensive dam management system with water level calculator using cusecs and MCFT (Million Cubic Feet).

## Tech Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- Data Storage: Excel (xlsx)
- Features: Water level calculator, Admin panel, Data visualization

## Key Formulas
- Inflow in Cusecs = (Difference in MCFT × 10^6) / (Time difference in seconds)
- Time difference = Dynamic calculation based on actual entry times (not fixed 24 hours)

## Project Structure
```
CRMS FINAL/
├── public/           # Frontend files
│   ├── css/         # Stylesheets
│   ├── js/          # JavaScript files
│   └── *.html       # HTML pages
├── data/            # Excel database storage
├── server.js        # Node.js backend server
└── package.json     # Dependencies
```

## Project Status
✅ All setup complete!
✅ Dependencies installed
✅ Server configured and running
✅ All pages created (Dashboard, Data Entry, Admin, Visualization)
✅ Excel integration ready
✅ Dynamic time calculation implemented
✅ Secure login system (username: admin, password: dam2025)
✅ Auto-refresh enabled (5 seconds for real-time updates)

## How to Run
1. Start server: `npm start` or use VS Code task "Start Dam Management Server"
2. Open browser: http://localhost:3000
3. Navigate between pages using the navigation menu

## Development Notes
- Server runs on port 3000
- Data automatically saved to Excel file in `data/` folder
- Charts use Chart.js from CDN
- All time calculations are dynamic (not fixed 24 hours)
