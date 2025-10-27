// pages/api/gmail/fetch.js
import { google } from "googleapis";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { accessToken, maxResults = 15 } = req.body;
  if (!accessToken) return res.status(400).json({ error: "No access token provided" });

  try {
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });
    const gmail = google.gmail({ version: "v1", auth });

    const listRes = await gmail.users.messages.list({ userId: "me", maxResults });
    const messages = listRes.data.messages || [];

    const emails = [];

    for (const msg of messages) {
      const m = await gmail.users.messages.get({ userId: "me", id: msg.id });
      const headers = m.data.payload.headers;
      const subject = headers.find(h => h.name === "Subject")?.value || "(No Subject)";
      const from = headers.find(h => h.name === "From")?.value || "(Unknown)";
      const snippet = m.data.snippet || "";
      emails.push({ id: msg.id, subject, from, snippet });
    }

    res.status(200).json(emails);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}