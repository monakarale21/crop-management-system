require("dotenv").config();
const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const crops = [
  {name:"Wheat", season:"Rabi", soil:"Well-drained loamy or clay-loam", water:"Moderate", duration:"110–140 days", temperature:"10–25°C", notes:"Needs a cool growing period and dry weather near harvest."},
  {name:"Rice", season:"Kharif", soil:"Clayey or clay-loam with good water retention", water:"High", duration:"110–150 days", temperature:"20–35°C", notes:"Needs reliable water; use locally suitable varieties."},
  {name:"Soybean", season:"Kharif", soil:"Well-drained loamy soil", water:"Moderate", duration:"90–120 days", temperature:"20–30°C", notes:"Avoid waterlogging; rotate with cereals where suitable."},
  {name:"Maize", season:"Kharif / Rabi", soil:"Well-drained fertile loam", water:"Moderate", duration:"90–120 days", temperature:"18–32°C", notes:"Sensitive to water stress around flowering."},
  {name:"Gram (Chickpea)", season:"Rabi", soil:"Well-drained loam to black soil", water:"Low to moderate", duration:"100–120 days", temperature:"15–25°C", notes:"Excess moisture can increase disease risk."},
  {name:"Mustard", season:"Rabi", soil:"Loamy or sandy-loam, well-drained", water:"Low to moderate", duration:"110–140 days", temperature:"10–25°C", notes:"Cool weather is generally suitable."},
  {name:"Cotton", season:"Kharif", soil:"Deep, well-drained black soil", water:"Moderate", duration:"150–180 days", temperature:"21–30°C", notes:"Long duration crop; needs careful pest monitoring."},
  {name:"Pigeon Pea (Tur)", season:"Kharif", soil:"Well-drained loam or black soil", water:"Low to moderate", duration:"150–180 days", temperature:"20–30°C", notes:"Relatively drought tolerant once established."}
];

app.get("/api/crops", (_req, res) => res.json(crops));

app.post("/api/plan", (req, res) => {
  const {area, soil, water, season, location} = req.body || {};
  if (!area || Number(area) <= 0 || !soil || !water || !season) {
    return res.status(400).json({error:"Enter a valid land area, soil type, water availability and season."});
  }
  const ranked = crops.map(c => {
    let score = 0;
    if (c.season.toLowerCase().includes(season.toLowerCase()) || c.season.includes("/")) score += 3;
    if (soil.toLowerCase().includes("black") && /black|loam/i.test(c.soil)) score += 2;
    if (soil.toLowerCase().includes("clay") && /clay/i.test(c.soil)) score += 2;
    if (soil.toLowerCase().includes("loam") && /loam/i.test(c.soil)) score += 2;
    if (water === "Low" && /low/i.test(c.water)) score += 2;
    if (water === "Moderate" && /moderate/i.test(c.water)) score += 2;
    if (water === "High" && /high/i.test(c.water)) score += 2;
    return {...c, score};
  }).sort((a,b)=>b.score-a.score).slice(0,3);
  res.json({
    location: location || "Not specified",
    area: Number(area),
    recommendations: ranked,
    advice: "These are preliminary educational suggestions. Confirm variety, sowing window, soil test results and local advisories with your Krishi Vigyan Kendra or agriculture officer before planting."
  });
});

app.post("/api/chat", async (req, res) => {
  const question = String(req.body?.message || "").trim();
  if (!question) return res.status(400).json({error:"Please type a question."});
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.json({reply:"Demo mode: I can help with crop selection, soil, irrigation, fertilizers, pests and harvesting. Add a Gemini API key in your .env file to enable AI-generated answers. For now, please include your crop name, location and crop stage for more useful guidance."});
  }
  try {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({contents:[{parts:[{text:
        "You are KrishiMitra, an agriculture education assistant for Indian farmers. Answer in simple language. Ask for crop, district, soil and crop stage if needed. Give cautious, practical general guidance. Do not claim certainty about plant disease from text alone, do not prescribe restricted pesticides, and recommend a local agriculture expert/KVK for serious crop loss. Clearly label estimates. User question: "+question
      }]}]})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || "AI service request failed");
    const reply = data.candidates?.[0]?.content?.parts?.map(p=>p.text || "").join("\n") || "I couldn't generate a response. Please try again.";
    res.json({reply});
  } catch (err) {
    res.status(502).json({error:"AI service is temporarily unavailable. Check your API key/model and try again.", detail:err.message});
  }
});

app.get("*", (_req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT, ()=>console.log(`Crop Management System running at http://localhost:${PORT}`));