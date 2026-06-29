import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Chat features will run in mock mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Dr. Snehalata's Dental Clinic facts for the AI Assistant
const CLINIC_INFO = `
Clinic Name: Dr. SNEHALATA'S DENTAL CLINIC AND IMPLANT CENTRE
Address: Dr. Snehalata's Dental Clinic, Destination Ostia, H1, Alandi - Moshi Rd, Dudulgaon, Moshi, Pimpri-Chinchwad, Maharashtra 412105
Contact Number: 07709717951
Clinic Timing: 10:00 AM to 1:00 PM and 5:00 PM to 9:30 PM (Appointments recommended)
Dentist: Dr. Snehalata (Highly caring, patient, ethical, and gentle dentist. Expert in painless procedures).
Key Technologies & Amenities:
- Digital X-rays (lower radiation, instant)
- Special dental intraoral camera for photo explanation
- Painless cleaning & tooth treatment
- Wheelchair-accessible seating and restroom
- On-site parking
- Nursing room for mothers and children

Key Services:
- Dental Implants (Premium implant centre)
- Root Canal Treatments (Ethical, smooth, and painless)
- Zirconia Crowns (Ultra-strong and natural looking)
- Preventive dentistry, teeth cleaning, fillings, and pediatric dentistry

Special Offer:
- First-time visitors booking through the website get a 15% discount on their first appointment checkup or treatment!
`;

// API Routes
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, symptomQuizData } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages array" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Return a simulated high-quality dental response if API key is missing
      const lastMsg = messages[messages.length - 1]?.content?.toLowerCase() || "";
      let mockReply = "Hello! I am Dr. Snehalata's AI Oral Health Assistant. I am currently running in offline guidance mode, but I can tell you that we offer state-of-the-art painless root canals, zirconia crowns, and advanced dental implants. Would you like to schedule an appointment? First-time bookings receive a 15% discount!";
      
      if (lastMsg.includes("implant")) {
        mockReply = "Dental implants are the gold standard for replacing missing teeth. At Dr. Snehalata's Implant Centre, we use advanced digital planning for safe, precise, and completely painless implant placements. First-time online bookings get a 15% discount! Would you like us to secure a slot?";
      } else if (lastMsg.includes("pain") || lastMsg.includes("hurt") || lastMsg.includes("ache")) {
        mockReply = "I am sorry to hear you're experiencing discomfort! Tooth pain can be caused by nerve irritation, a deep cavity, or gum issues. Dr. Snehalata is renowned for gentle, completely painless examinations using intraoral cameras and low-radiation digital X-rays. Please schedule an appointment (you'll get a 15% first-visit discount) to get quick relief.";
      } else if (lastMsg.includes("root canal") || lastMsg.includes("rct")) {
        mockReply = "A Root Canal Treatment (RCT) saves a damaged tooth by cleaning out the infected pulp. Patients routinely praise Dr. Snehalata for doing smooth, painless, and highly ethical root canals, followed by ultra-strong Zirconia crowns. Would you like to look at open slots today?";
      } else if (lastMsg.includes("price") || lastMsg.includes("cost") || lastMsg.includes("discount")) {
        mockReply = "We believe in honest, ethical pricing. Online bookings for 1st-time appointments receive an automatic 15% discount! Regular checkups, painless cleaning, root canals, and premium implants are priced very competitively. You can view our services list, or complete our quick 4-question oral health score quiz to check your teeth status!";
      }

      return res.json({ reply: mockReply });
    }

    const ai = getGeminiClient();
    
    // Construct formatting and contextual guidance
    let systemInstruction = `You are the highly professional, empathetic, and knowledgeable AI Oral Health Guide and Assistant for Dr. SNEHALATA'S DENTAL CLINIC AND IMPLANT CENTRE.
Your goal is to answer patient inquiries about oral hygiene, common dental issues (symptoms, pain, dental implants, root canals, dental crowns), and clinic logistics.

Here are the details of the business you represent:
${CLINIC_INFO}

Guidelines:
1. Always maintain an encouraging, professional, gentle, and warm medical tone.
2. Emphasize that Dr. Snehalata is expert, ethical, patient, and patient-first, and that treatments are virtually painless.
3. If the user mentions symptoms or tooth pain, provide gentle educational explanations of possible causes, suggest helpful immediate home-care remedies (like rinsing with warm salt water or avoiding cold foods), but ALWAYS advise scheduling a professional clinical examination with Dr. Snehalata for a definitive diagnosis.
4. Promote the 15% discount for first-time online bookings!
5. Keep your responses structured, clear, and highly scannable using bullet points where appropriate.
6. Refuse to diagnose complex non-dental medical conditions. Keep the focus entirely on dental and oral health.
`;

    if (symptomQuizData) {
      systemInstruction += `\n\nCONTEXT: The user just completed a brief Oral Health Assessment. Here are their self-reported answers:
- Current main issue: ${symptomQuizData.primaryConcern || "N/A"}
- Discomfort level: ${symptomQuizData.painLevel || "None"} / 10
- Temperature sensitivity: ${symptomQuizData.sensitivity || "No"}
- Last dental visit: ${symptomQuizData.lastVisit || "More than a year ago"}
Tailor your response to address these specific answers and suggest next steps!`;
    }

    // Format messages for the @google/genai SDK
    // The chats SDK works, but we can also use ai.models.generateContent with standard chat role formats
    const formattedContents = messages.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ reply: result.text || "I am here to assist with all your dental inquiries. How can I help you today?" });

  } catch (error: any) {
    console.error("Gemini API Error in backend:", error);
    res.status(500).json({ error: "Failed to fetch response from dental assistant", details: error.message });
  }
});

// Configure Vite or Static files depending on environment
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express custom server running on http://0.0.0.0:${PORT}`);
  });
}

initServer().catch(err => {
  console.error("Failed to initialize server:", err);
});
