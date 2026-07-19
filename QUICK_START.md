# Quick Start Guide - NagarSeva

## 🚀 Get Running in 2 Minutes

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

### Step 3: Open in Browser
Navigate to: **http://localhost:5173**

That's it! The app is fully functional with pre-loaded mock data.

---

## 📖 What You Can Do Right Now

### 🏘️ Report an Issue (Home Page)
1. Select an issue category (e.g., "Broken Infrastructure")
2. Write a detailed description
3. Optionally upload a photo
4. Click "Use My Location" or select a ward
5. Submit and watch the AI classify it!

### 📋 Track Complaints
1. View all 19 pre-loaded complaints
2. Filter by status, ward, or search
3. Click "More" to see full details
4. Notice how complaints auto-escalate after 30 seconds!

### 🗺️ Safety Heatmap
1. Drag the time slider to change the hour (0-23)
2. See different colored zones:
   - 🟡 Yellow = Safe (Day)
   - 🟠 Orange = Caution (Evening)  
   - 🔴 Red = Dangerous (Night)
3. Click pins on the map to see complaint details

### 🛣️ Safe Route
1. Pick two landmarks (e.g., Gateway → Worli Seaface)
2. System shows safe route with hazard warnings
3. View distance and safety score
4. See which zones to avoid

### 📊 Ward Dashboard
1. View comprehensive analytics
2. Check ward leaderboard rankings
3. See department efficiency reports
4. Explore charts and metrics

---

## 🎨 Key Features Demonstrated

✅ **AI Classification** - Analyzes descriptions for urgency  
✅ **Auto-Escalation** - Complaints escalate after 30 seconds  
✅ **Geolocation** - Browser geolocation support  
✅ **Interactive Maps** - Leaflet with filtering  
✅ **Analytics** - Recharts dashboards  
✅ **Responsive Design** - Works on mobile/tablet/desktop  
✅ **No Backend Needed** - In-memory context state  

---

## 🛠️ Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

---

## 📱 Test on Mobile

Use your phone to visit: `http://YOUR_IP:5173`

(Replace YOUR_IP with your computer's local IP address)

---

## 🧪 Try These Scenarios

### Scenario 1: Report a High-Priority Issue
- Category: "Poor Lighting"
- Description: "Street lights broken near Worli Bridge - very dangerous at night"
- Watch it get classified as "High" priority with Electricity Dept assignment

### Scenario 2: Watch Auto-Escalation
1. Go to Track Complaints
2. Refresh the page after 30+ seconds
3. Notice some "Reported" items turn to "Escalated"

### Scenario 3: Find Safe Route at Night
1. Go to Safe Route page
2. Select any two landmarks
3. Slide time to 23:00 (11 PM)
4. See how safety score drops with night hours

### Scenario 4: Analytics Deep Dive
1. Dashboard shows all metrics
2. Click on different ward tabs
3. Check which wards respond fastest
4. View department efficiency

---

## 🎯 Architecture Quick Overview

```
App (React Router)
  └─ ComplaintProvider (Context API)
      ├─ ReportIssue.jsx       → Form + AI Mock
      ├─ TrackComplaints.jsx   → Table + Filter
      ├─ SafetyHeatmap.jsx     → Leaflet Map + Time Slider
      ├─ SafeRoute.jsx         → Route Finder + Map
      └─ WardDashboard.jsx     → Recharts Analytics

State:
  └─ ComplaintContext
      ├─ 19 Mock Complaints (pre-seeded)
      ├─ Auto-escalation every 10 seconds
      └─ Add/Update complaint actions
```

---

## ❓ FAQ

**Q: Where is my data stored?**
A: In browser memory (localStorage not used). Refreshing page reloads mock data.

**Q: Can I upload real photos?**
A: Photos are stored as base64 in memory only. For real storage, integrate a backend.

**Q: How does the geolocation work?**
A: Uses browser's navigator.geolocation API. Most phones will ask permission.

**Q: Can I deploy this?**
A: Yes! Run `npm run build` and deploy the `dist/` folder to any static host (Vercel, Netlify, GitHub Pages, etc.)

**Q: How to add real AI classification?**
A: Replace the `mockLLMClassify()` function in ReportIssue.jsx with an API call to Claude/OpenAI.

---

## 🚀 Next Steps

- Add a backend (Node/Express/Django)
- Integrate real database (PostgreSQL/MongoDB)
- Connect to actual government APIs
- Add user authentication
- Enable real photo storage (AWS S3, Cloudinary)
- Deploy to production

---

**Enjoy using NagarSeva! 🎉**

For detailed documentation, see [README.md](README.md)
