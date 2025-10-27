import OpenAI from "openai";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { emails, openAiKey } = req.body;

  if (!emails || !emails.length) return res.status(400).json({ error: "No emails provided" });
  if (!openAiKey) return res.status(400).json({ error: "No OpenAI key provided" });

  try {
    const client = new OpenAI({ apiKey: openAiKey });
    const classified = [];

    for (const email of emails) {
      const prompt = `Classify this email into one of: Important, Promotions, Social, Marketing, Spam, General.
      
Subject: ${email.subject}
From: ${email.from}
Snippet: ${email.snippet}

Category:`;

      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
      });

      const category = response.choices[0].message.content.trim();
      classified.push({ ...email, category });
    }

    res.status(200).json(classified);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
