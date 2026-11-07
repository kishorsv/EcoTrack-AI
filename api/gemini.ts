import { GoogleGenAI } from '@google/genai';

export default async function handler(req: any, res: any) {
  // Set CORS and JSON headers
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const rawEndpoint = (req.query?.endpoint || req.url?.replace(/^\/api\/gemini\/?/, '').split('?')[0]) as string;
  const endpoint = rawEndpoint?.replace(/^\/+/, '');

  if (endpoint === 'health' || req.method === 'GET') {
    res.status(200).json({
      status: 'operational',
      service: 'EcoTrack Gemini AI Backend (Vercel Serverless)',
      model: 'gemini-3.8-flash',
      timestamp: new Date().toISOString(),
      apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      res.status(200).json({
        error: 'GEMINI_API_KEY not configured on server',
        fallback: true,
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build-ecotrack',
        },
      },
    });

    if (endpoint === 'classify') {
      const { imageBase64, mimeType = 'image/jpeg', notes } = body;
      const prompt = `You are EcoTrack AI Waste Intelligence Engine.
Analyze this waste item or container image.
Provide a structured JSON response with:
1. "category": One of "Plastic", "Organic / Compost", "Paper & Cardboard", "Metal", "Glass", "E-Waste", "Hazardous", or "Residual / Landfill"
2. "confidence": Number between 80 and 99
3. "itemDetected": Specific name of the item (e.g., "PET Soda Bottle", "Corrugated Shipping Box", "Aluminium Beverage Can", "Organic Food Scraps")
4. "recyclability": "High", "Moderate", "Special Treatment Required", or "Non-recyclable"
5. "segregationBin": Recommended bin color and type (e.g., "Blue Bin (Plastics & Synthetics)", "Green Bin (Organic Compost)", "Yellow Bin (Paper/Fiber)", "Gray Bin (Metals)")
6. "carbonSavedKg": Estimated kg of CO2 equivalent saved if properly recycled (e.g. 0.45)
7. "contaminationRisk": "Low", "Medium", or "High"
8. "instructions": Array of 3 short practical steps (e.g. "Rinse residue", "Remove non-plastic label/cap", "Flatten to save volume")
9. "materialComposition": Detailed breakdown string (e.g., "Polyethylene Terephthalate (PETE #1)")

Return STRICT VALID JSON only with no markdown fences, no surrounding commentary.`;

      let contents: any = prompt;
      if (imageBase64) {
        const strippedBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
        contents = {
          parts: [
            {
              inlineData: {
                mimeType,
                data: strippedBase64,
              },
            },
            { text: prompt + (notes ? `\nUser notes: ${notes}` : '') },
          ],
        };
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.status(200).json(parsed);
      return;
    }

    if (endpoint === 'predict-overflow') {
      const { binId, fillLevel, fillRatePerHour, location, wasteType, tempC, humidity } = body;
      const prompt = `Analyze smart waste bin sensor telemetry:
Bin ID: ${binId}
Waste Type: ${wasteType}
Location: ${location}
Current Fill Level: ${fillLevel}%
Fill Rate: ${fillRatePerHour || 4.2}%/hour
Current Temp: ${tempC || 24}°C
Humidity: ${humidity || 55}%

Respond in JSON with:
1. "predictedOverflowHours": Estimated hours until 95% full (number, e.g. 3.4)
2. "urgencyLevel": "Normal" | "Elevated" | "Critical - Immediate Action"
3. "anomalyDetected": boolean
4. "anomalyReason": string or null
5. "recommendedCollectionWindow": string
6. "odorRisk": "Low" | "Medium" | "High"
7. "routeOptimizationNote": string advice for routing engine

Return STRICT JSON only.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.status(200).json(parsed);
      return;
    }

    if (endpoint === 'generate-report') {
      const { period, totalBins, totalCollectedTons, diversionRate, topZone } = body;
      const prompt = `Generate an Executive Sustainability & Operational Report for EcoTrack AI:
Period: ${period || 'Current Month'}
Total Smart Bins Monitored: ${totalBins || 342}
Total Waste Collected: ${totalCollectedTons || '1,248.5'} tons
Recycling & Composting Diversion Rate: ${diversionRate || '68.4'}%
Highest Volume Zone: ${topZone || 'Metropolitan Core / Commercial District'}

Provide JSON with:
1. "executiveSummary": 3-sentence high level summary
2. "keyAchievements": array of 4 bullet points with metrics
3. "co2ReductionTons": number
4. "fleetFuelSavedLiters": number
5. "topRecommendations": array of 3 tactical recommendations
6. "esgScore": number between 8.5 and 9.8

Return STRICT JSON only.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.status(200).json(parsed);
      return;
    }

    if (endpoint === 'assistant-chat') {
      const { message, liveContext } = body;
      const contextInstruction = liveContext
        ? `\nCURRENT VERIFIED LIVE SYSTEM DATABASE TELEMETRY:
- City: ${liveContext.cityName || 'San Francisco Metro'}
- Total Smart Bins Monitored: ${liveContext.totalBins || 0}
- Bins at Critical/High Overflow (>=80%): ${liveContext.criticalBins || 0}
- Active Collection Fleet: ${liveContext.activeVehicles || 0}
- Unresolved Emergency Incidents: ${liveContext.emergencyAlertsCount || 0}
- Open Citizen Complaints: ${liveContext.openComplaints || 0}
- User Role: ${liveContext.userRole || 'Super Admin'}
- EcoCredits Balance: ${liveContext.userPoints || 0} pts

GROUNDING RULES:
1. Always reference this actual database state when the user asks about bin counts, vehicle status, emergency incidents, or city metrics.
2. Distinguish verified facts from AI forecasts.
3. If specific information is outside this dataset, state that clearly rather than inventing details.`
        : '';

      const chat = ai.chats.create({
        model: 'gemini-3.8-flash',
        config: {
          systemInstruction: `You are EcoTrack AI Assistant (EcoBot AI 2.0), the expert urban waste management & environmental sustainability AI.
You advise municipal operators, route dispatchers, and citizens on smart bin IoT monitoring, optimized route dispatch, waste segregation rules, recycling economics, composting, and carbon reduction metrics.
${contextInstruction}
Keep responses concise, helpful, data-driven, and actionable. Use bullet points where appropriate.`,
        },
      });

      const response = await chat.sendMessage({
        message,
      });

      res.status(200).json({ reply: response.text });
      return;
    }

    res.status(404).json({ error: `Unknown endpoint: ${endpoint}` });
  } catch (err: any) {
    console.error('Gemini Vercel API Error:', err);
    res.status(500).json({
      error: err.message || 'Gemini processing error',
      fallback: true,
    });
  }
}
