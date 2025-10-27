"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useState } from "react";
import EmailList from "../components/EmailList";

export default function Home() {
  const { data: session } = useSession();
  const [emails, setEmails] = useState([]);
  const [classifiedEmails, setClassifiedEmails] = useState([]);
  const [openAiKey, setOpenAiKey] = useState(
    typeof window !== "undefined" ? localStorage.getItem("openai_key") || "" : ""
  );
  const [loading, setLoading] = useState(false);

  const handleKeySave = () => {
    localStorage.setItem("openai_key", openAiKey);
    alert("✅ OpenAI API key saved locally!");
  };

  const fetchEmails = async () => {
    if (!session?.accessToken) return alert("No access token found!");
    setLoading(true);

    try {
      const res = await fetch("/api/gmail/fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken: session.accessToken, maxResults: 15 }),
      });

      if (!res.ok) {
        const err = await res.json();
        return alert("Error fetching emails: " + err.error);
      }

      const data = await res.json();
      setEmails(data);
      localStorage.setItem("emails", JSON.stringify(data));
    } catch (error) {
      console.error(error);
      alert("Error fetching emails: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const classifyEmails = async () => {
    if (!emails.length) return alert("No emails to classify!");
    if (!openAiKey) return alert("Enter your OpenAI API key!");

    setLoading(true);
    try {
      const res = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emails, openAiKey }),
      });

      if (!res.ok) {
        const err = await res.json();
        return alert("Error classifying emails: " + err.error);
      }

      const data = await res.json();
      setClassifiedEmails(data);
    } catch (error) {
      console.error(error);
      alert("Error classifying emails: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <h1 className="text-3xl font-bold mb-4">Gmail Classifier</h1>
        <button
          onClick={() => signIn("google")}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Welcome, {session.user.name}</h1>

      <div className="flex gap-2 mb-4">
        <input
          type="password"
          value={openAiKey}
          onChange={(e) => setOpenAiKey(e.target.value)}
          placeholder="Enter OpenAI API Key"
          className="border px-3 py-2 rounded w-full"
        />
        <button
          onClick={handleKeySave}
          className="bg-green-500 text-white px-4 rounded"
        >
          Save
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={fetchEmails}
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? "Fetching..." : "Fetch Emails"}
        </button>
        <button
          onClick={classifyEmails}
          disabled={loading || !emails.length}
          className="bg-purple-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? "Classifying..." : "Classify Emails"}
        </button>
        <button
          onClick={() => signOut()}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      <EmailList emails={classifiedEmails.length ? classifiedEmails : emails} />
    </div>
  );
}
