# KrishiMitra – Crop Management System

A student mini-project built with HTML, CSS, JavaScript, Node.js and Express.

## Requirements
- Node.js 18 or newer
- VS Code
- Internet connection for map tiles, Google Fonts and Leaflet CDN
- Optional Gemini API key for live AI responses

## Run in VS Code
1. Extract `crop-management-system.zip`.
2. Open the extracted `crop-management-system` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run `npm install`.
5. Copy `.env.example` to a new file named `.env`.
6. For AI answers, add your Gemini API key to `GEMINI_API_KEY` in `.env`. Keep this key private; never put it in `public/app.js`.
7. Run `npm start`.
8. Open `http://localhost:3000` in your browser.

## Demo login
- Identity: enter any 4–12 digits (not a real Aadhaar number).
- OTP: `123456`.
This is a front-end demo only. It does not authenticate Aadhaar or send OTPs.

## Main features
- Overview dashboard
- Crop library loaded from Express API
- Rule-based crop planner using season, soil and water inputs
- Profit and budget estimator
- Interactive Leaflet map with illustrative crop markers
- Farmer feedback stored in browser memory for the current session
- Agriculture-focused chatbot API with optional Gemini integration

## Important project limitations
- Map markers are sample/illustrative data, not live crop detection or satellite monitoring.
- Crop prices are not automatically fetched. A real price feature should connect to a verified mandi-price data source and show its update date.
- Planner suggestions are preliminary rule-based suggestions, not agronomic guarantees. Improve the dataset using local agriculture department/KVK recommendations.
- Feedback is session-only. A production version needs a database, authentication and moderation.
- For a real Aadhaar-based system, use an approved identity-verification provider and follow applicable UIDAI requirements. Do not collect Aadhaar data in this demo.
