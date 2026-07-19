# 🏛️ NagarSeva - Civic Grievance & Community Safety Platform

A modern React-based web application for reporting, tracking, and managing civic grievances in Indian cities. Built with cutting-edge technologies and featuring AI-powered classification, real-time safety heatmaps, and automated escalation systems.

## 🎯 Features

### 1. **Report Issue** (`/report`)
- 📸 Photo upload with preview (in-memory, no backend storage)
- 📍 Geolocation support using browser's navigator API
- 🏷️ Category selection (Broken Infrastructure, Illegal Dumping, Unsafe Area, Poor Lighting, Encroachment)
- 🤖 AI-powered urgency classification (Low/Medium/High)
- 🏢 Automatic department routing based on category
- 🆔 Complaint ID generation
- ✓ Instant confirmation with AI-assigned details

### 2. **Track Complaints** (`/track`)
- 📊 Real-time complaint list with filters
- 🏷️ Status badges (Reported, In Progress, Escalated, Resolved)
- 🔍 Search by complaint ID, category, or description
- 📍 Filter by ward
- ⏰ Time-since-reported display
- 🚨 Auto-escalation indicator (30-minute threshold)
- 📈 Summary statistics

### 3. **Safety Heatmap** (`/heatmap`)
- 🗺️ Interactive Leaflet map centered on Mumbai
- 🎨 Color-coded safety zones:
  - 🟡 Yellow: Day (6:00-18:00) - Relatively Safe
  - 🟠 Orange: Evening (18:00-21:00) - Caution Advised
  - 🔴 Red: Night (21:00-6:00) - High Risk
- ⏱️ Time slider (0-23 hours) for real-time filtering
- 📍 Pins for all "Unsafe Area" and "Poor Lighting" complaints
- 📊 Safety statistics

### 4. **Safe Route Recommendation** (`/route`)
- 📍 Start/End location selection from 8 landmarks
- 🗺️ Visual route display on map
- 🛡️ Safety score based on unsafe zones
- ⚠️ Automated hazard warnings
- 🧭 Nearby safety statistics
- 📏 Distance calculation

### 5. **Ward Dashboard** (`/dashboard`)
- 📊 Comprehensive analytics with Recharts
- 📈 Charts:
  - Status distribution (pie chart)
  - Complaints by category (horizontal bar)
  - Complaints by ward (bar chart)
  - Urgency levels (bar chart)
- 🏆 Ward responsiveness leaderboard
- 🏢 Department efficiency report
- 🎯 Key metrics (total, resolution rate, escalated, avg time)

## 🛠️ Tech Stack

- **Frontend Framework**: React 18 + Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS 3
- **Charts**: Recharts 2
- **Maps**: Leaflet + React-Leaflet
- **State Management**: React Context API + useReducer
- **Build Tool**: Vite

## 📦 Dependencies

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "recharts": "^2.10.3",
  "leaflet": "^1.9.4",
  "react-leaflet": "^4.2.1"
}
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation & Setup

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
# Navigate to http://localhost:5173
```

The app will load with pre-seeded mock data (15-20 complaints) and is fully functional with no additional setup required.

### Building for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
src/
├── pages/
│   ├── ReportIssue.jsx          # Report complaint form
│   ├── TrackComplaints.jsx      # View & filter complaints
│   ├── SafetyHeatmap.jsx        # Interactive safety map
│   ├── SafeRoute.jsx            # Route recommendation
│   └── WardDashboard.jsx        # Analytics dashboard
├── components/
│   └── (Custom UI components)
├── context/
│   ├── ComplaintContext.jsx     # State management
│   └── mockData.js              # 19 seeded complaints
├── App.jsx                       # Main app with routing
├── main.jsx                      # React entry point
└── index.css                     # Tailwind imports
```

## 🎨 Design System

### Color Palette
- **Primary Blue**: `#2563eb` (Government Blue)
- **Light Blue**: `#3b82f6`
- **Green**: `#10b981` (Government Green)
- **Status Colors**:
  - Reported: Blue
  - In Progress: Yellow
  - Escalated: Red
  - Resolved: Green

### Responsive Design
- Mobile-first approach
- Tailwind grid/flex utilities
- Fully responsive on small, medium, and large screens

## 🔄 State Management

### ComplaintContext
Manages application state using React Context + useReducer:

```javascript
{
  complaints: [
    {
      id: string,
      category: string,
      status: 'Reported' | 'In Progress' | 'Escalated' | 'Resolved',
      department: string,
      ward: string,
      latitude: number,
      longitude: number,
      timestamp: Date,
      description: string,
      photos: string[],
      urgency: 'Low' | 'Medium' | 'High',
      escalated: boolean
    }
  ]
}
```

### Auto-Escalation Logic
- Runs every 10 seconds via interval
- Complaints auto-escalate to "Escalated" status if 30+ seconds old and not resolved
- Updates complaint display automatically

## 🤖 AI Classification (Mock)

The "Report Issue" form includes a mock LLM classifier that:
- Analyzes complaint description for urgency keywords
- Assigns urgency level: Low, Medium, or High
- Maps categories to departments:
  - Broken Infrastructure → Municipal Engineering Dept
  - Illegal Dumping → Sanitation Dept
  - Unsafe Area → Police
  - Poor Lighting → Electricity Dept + Police
  - Encroachment → Town Planning Dept

## 📍 Mock Data

19 pre-seeded complaints across 5 wards:
- **Malad** (4 complaints)
- **Andheri** (4 complaints)
- **Dadar** (4 complaints)
- **Bandra** (4 complaints)
- **Worli** (3 complaints)

Each complaint includes:
- Realistic descriptions
- Geolocation coordinates (Mumbai area)
- Status and escalation states
- Urgency levels
- Mock photo URLs
- Timestamp variation

## 🌍 Geographic Context

- **City**: Mumbai, India
- **Center Coordinates**: 19.0760°N, 72.8777°E
- **5 Key Wards**: Malad, Andheri, Dadar, Bandra, Worli
- **8 Landmarks** for route recommendations: Gateway of India, Bandra Bandstand, Worli Seaface, etc.

## 🎯 Usage Examples

### Report a Complaint
1. Click "🏘️ Report Issue" in navigation
2. Select issue category
3. Choose "Use my location" or select a ward
4. Provide detailed description
5. Optionally upload a photo
6. Submit for AI classification

### Track Issues
1. Go to "📋 Track Complaints"
2. Filter by status, ward, or search
3. Click "More" to expand details
4. View photos and escalation status

### View Safety Map
1. Navigate to "🗺️ Safety Heatmap"
2. Adjust time slider to see different hour zones
3. Click pins for complaint details
4. Filter by time-of-day categories

### Find Safe Route
1. Go to "🛣️ Safe Route"
2. Select start and end landmarks
3. View route on map with unsafe zones
4. Check safety score and recommendations

### Analyze Metrics
1. Open "📊 Ward Dashboard"
2. Review key metrics at the top
3. Explore charts for trends
4. Check ward leaderboard and department efficiency

## 🔒 Privacy & Security

- **No backend**: All data stored in browser memory
- **No cloud storage**: Photos are base64-encoded and kept in-memory
- **Geolocation**: Only captured with user consent via browser API
- **Data persistence**: Resets on page refresh (demo mode)

## 📱 Browser Compatibility

- Chrome/Edge 88+
- Firefox 87+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🐛 Known Limitations

- In-memory data (resets on refresh)
- Mock geolocation data approximation
- Simplified route calculation (bounding box)
- Mock LLM classification (keyword-based)
- No real photo storage (base64 preview only)

## 🚧 Future Enhancements

- Backend API integration
- Real database storage
- Actual ML-based classification
- Social features (upvotes, comments)
- Mobile app (React Native)
- Push notifications
- Complaint status updates via email/SMS
- Integration with official government portals

## 📄 License

Open source project for civic engagement.

## 👥 Contributing

Community contributions welcome! Submit issues and pull requests.

## 📞 Support

For questions or issues:
- Email: support@nagarseva.gov.in
- Helpline: 1234-NagarSeva

---

**Made with ❤️ for Civic Empowerment**
