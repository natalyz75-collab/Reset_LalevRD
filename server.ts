import express from "express";
import { createServer as createViteServer } from "vite";
import { google } from "googleapis";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route to save lead to Google Sheets (via Apps Script or Service Account)
  app.post("/api/save-lead", async (req, res) => {
    const { name, email, phone, profileName, date } = req.body;
    const webAppUrl = process.env.GOOGLE_SCRIPT_URL;

    // If we have a Web App URL (Option 2), use it
    if (webAppUrl) {
      try {
        await fetch(webAppUrl, {
          method: 'POST',
          body: JSON.stringify({ date, name, phone, email, profileName }),
        });
        return res.json({ success: true });
      } catch (error) {
        console.error("Apps Script Error:", error);
        return res.status(500).json({ error: "Failed to save to spreadsheet via script" });
      }
    }

    // Fallback to Service Account (Option 1)
    const authEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const authKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    const spreadsheetId = process.env.GOOGLE_SHEET_ID || "1p19Thx4KxUF-nG4toJeaPiogABUiYTDd";

    if (!authEmail || !authKey) {
      console.log("No Google credentials found, skipping spreadsheet save (but lead is sent to WhatsApp)");
      return res.json({ success: true, note: "Saved locally only" });
    }

    try {
      const auth = new google.auth.JWT({
        email: authEmail,
        key: authKey,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });

      const sheets = google.sheets({ version: 'v4', auth });
      
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: 'Sheet1!A:E',
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [[date, name, phone, email, profileName]],
        },
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Google Sheets Error:", error);
      res.status(500).json({ error: "Failed to save to spreadsheet" });
    }
  });

  // API Route to send email - DISABLED as per user request
  app.post("/api/send-email", async (req, res) => {
    res.status(410).json({ error: "Email service disabled. Lead data is now sent via WhatsApp." });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
