import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "decimas_db.json");

// Initialize Gemini client lazily to avoid crash if variable is not loaded immediately
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Gemini endpoints will fail.");
    }
    geminiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FOR_BUILD_ONLY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return geminiClient;
}

app.use(express.json());

// Initialize Local JSON Database
const defaultDecimas = [
  {
    id: "default-1",
    title: "Andamiaje del Sur",
    author: "Prof. Arturo Melo",
    topic: "Co-creación",
    pillar: "Co-creación",
    content: "En la tierra sureña de volcán y arcilla,\nse levanta el andamio con humilde brillo.\nLa arcilla del saber, tierno ladrillo,\nguía al estudiante a la maravillosa orilla.\nLa IA no es espada que degüella,\nes una mano franca que acompaña el trazo,\nofreciendo al alumno un firme lazo\npara que imprima su propia huella,\nuniendo técnica y andino paisaje,\ncon la paciencia de este noble viaje.",
    likes: 14,
    date: "2026-06-09"
  },
  {
    id: "default-2",
    title: "Taller del Galeras",
    author: "Dra. Eliana Rosero",
    topic: "Relevancia",
    pillar: "Relevancia",
    content: "Bajo la sombra del gran Galeras,\ndibujamos aulas libres de cadenas,\ndonde el silicio rompe las arenas\ny abre al docente nuevas fronteras.\nROCAS mide el pilar con gran paciencia,\nla relevancia de nuestro territorio,\nhaciendo del taller un auditorio,\nque une memoria, diseño e inteligencia.\nEl Sur Global eleva su estructura,\ncon andamiaje que al futuro asegura.",
    likes: 8,
    date: "2026-06-08"
  },
  {
    id: "default-3",
    title: "Sostenibilidad de Tapia y Silicio",
    author: "Arq. Mario Pastas",
    topic: "Sostenibilidad",
    pillar: "Sostenibilidad",
    content: "Sostenible es la tierra donde habitas,\nla tapia que resiste al viento andino,\nel barro que modela nuestro camino\ny el código que en la pantalla citas.\nLa IA calcula el asoleamiento fino,\noptimiza vientos en la arquitectura,\nmientras sostiene la mirada pura\ndel docente en su rumbo genuino.\nEs ética que abriga el pensamiento,\nen armonía con el firme viento.",
    likes: 21,
    date: "2026-06-09"
  }
];

function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultDecimas, null, 2), "utf-8");
      return defaultDecimas;
    }
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading db file, using defaults:", error);
    return defaultDecimas;
  }
}

function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing db file:", error);
  }
}

// REST Api routes
app.get("/api/shared-decimas", (req, res) => {
  const decimas = readDB();
  res.json({ success: true, count: decimas.length, data: decimas });
});

app.post("/api/share-decima", (req, res) => {
  const { title, author, content, topic, pillar } = req.body;
  if (!title || !author || !content) {
    return res.status(400).json({ success: false, error: "Faltan campos obligatorios: título, autor y contenido." });
  }

  const decimas = readDB();
  const newDecima = {
    id: "decima_" + Date.now(),
    title: String(title).slice(0, 100),
    author: String(author).slice(0, 100),
    topic: String(topic || pillar || "General").slice(0, 50),
    pillar: String(pillar || "General").slice(0, 50),
    content: String(content).slice(0, 1000),
    likes: 0,
    date: new Date().toISOString().split("T")[0]
  };

  decimas.unshift(newDecima);
  writeDB(decimas);

  res.json({ success: true, data: newDecima });
});

app.post("/api/like-decima", (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ success: false, error: "ID de décima es requerido." });
  }

  const decimas = readDB();
  const item = decimas.find((d: any) => d.id === id);
  if (item) {
    item.likes = (item.likes || 0) + 1;
    writeDB(decimas);
    return res.json({ success: true, likes: item.likes });
  }

  res.status(404).json({ success: false, error: "Décima no encontrada." });
});

// AI endpoints using server-side Gemini
app.post("/api/generate-decima", async (req, res) => {
  const { pillar, contextExtra, customAuthor } = req.body;
  
  if (!pillar) {
    return res.status(400).json({ success: false, error: "El pilar del Framework ROCAS es obligatorio." });
  }

  try {
    const aiClient = getGeminiClient();
    
    const prompt = `Escribe una hermosa décima espinela (estructura de 10 líneas con rima en español, típica de la tradición oral andina/de Nariño) que represente el pilar "${pillar}" del Framework ROCAS para la Facultad de Arquitectura de la Universidad de Nariño (Udenar) en Pasto, Colombia.
    Detalles opcionales adicionales redactados por el usuario para inspirar la décima: "${contextExtra || "Ninguno"}".
    El autor sugerido es: "${customAuthor || "Docente Udenar"}".
    
    Devuelve un objeto JSON estructurado que contenga:
    - "title": Un título evocativo de estilo arquitectónico y poético para la décima.
    - "content": Los 10 versos formateados con saltos de línea (\\n). Recuerda que una décima tiene exactamente 10 líneas de poesía. Haz que rime de forma sonora y rítmica.
    - "explanation": Una breve explicación de un párrafo (máximo 3 líneas) sobre cómo esta décima conecta el pilar "${pillar}" con el andamiaje del taller de proyectos arquitectónicos en Pasto y la geografía de Nariño (vientos, montañas, Galeras, tapia andina, etc.).`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Eres un poeta y académico experto de Pasto, Nariño, especialista en el Framework ROCAS, la arquitectura andina de tierra y madera, y la tradición andrágogica del Sur Global. Generas respuestas en formato JSON con la máxima calidad literaria.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["title", "content", "explanation"],
          properties: {
            title: {
              type: Type.STRING,
              description: "Elegant title incorporating architecture and local elements."
            },
            content: {
              type: Type.STRING,
              description: "Stanza of exactly 10 lines, formatted with linebreaks."
            },
            explanation: {
              type: Type.STRING,
              description: "A short pedagogical description linking the poem with ROCAS and regional architecture."
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    res.status(500).json({
      success: false,
      error: "Error al invocar la IA de Gemini: " + (error.message || String(error))
    });
  }
});

// Mount Vite middleware or static files depending on mode
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
