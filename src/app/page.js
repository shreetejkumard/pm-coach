"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import SetupPage from "@/components/SetupPage";
import InterviewPage from "@/components/InterviewPage";
import SettingsModal from "@/components/SettingsModal";
import EvalsModal from "@/components/EvalsModal";

const STORAGE_KEYS = {
  PROVIDER: "pm_coach_provider",
  API_KEY: "pm_coach_gemini_key",
  MODEL: "pm_coach_gemini_model",
  FLAGS: "pm_coach_flagged_evals"
};

export default function HomePage() {
  const [page, setPage] = useState("setup");
  const [provider, setProvider] = useState("gemini");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("gemini-2.5-flash");
  const [hasServerKey, setHasServerKey] = useState(false);
  const [evalStatus, setEvalStatus] = useState("");
  const [flaggedLog, setFlaggedLog] = useState([]);

  // Setup state
  const [role, setRole] = useState("AI Product Manager");
  const [round, setRound] = useState("Any");
  const [resume, setResume] = useState("");
  const [jd, setJd] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [duration, setDuration] = useState(30);
  const [isPreparing, setIsPreparing] = useState(false);

  // Interview state
  const [company, setCompany] = useState("Google");
  const [activeRound, setActiveRound] = useState("Product Sense");
  const [q1, setQ1] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [flagMessage, setFlagMessage] = useState("");

  // Timer state
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timerPaused, setTimerPaused] = useState(false);

  // Modals
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [evalsOpen, setEvalsOpen] = useState(false);

  useEffect(() => {
    setProvider(localStorage.getItem(STORAGE_KEYS.PROVIDER) || "gemini");
    setApiKey(localStorage.getItem(STORAGE_KEYS.API_KEY) || "");
    setModel(localStorage.getItem(STORAGE_KEYS.MODEL) || "gemini-2.5-flash");
    setFlaggedLog(JSON.parse(localStorage.getItem(STORAGE_KEYS.FLAGS) || "[]"));

    fetch("/api/eval-status")
      .then((r) => r.json())
      .then((d) => {
        setEvalStatus(d.statusText || "");
        setHasServerKey(Boolean(d.hasServerKey));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (page !== "interview" || !timerEnabled || timerPaused || evaluation || remainingSeconds <= 0) {
      return;
    }
    const id = setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [page, timerEnabled, timerPaused, evaluation, remainingSeconds]);

  const loadSampleProfile = () => {
    setRole("Associate Product Manager (APM)");
    setRound("Product Sense");
    setResume(
      "Product Management aspirant with 2 years of experience in B2C operations and product analytics. Built a Voice of Customer Copilot using Gemini API that clustered 200+ app reviews into pain points with source citations, tested with 2 startup founders. Skilled in SQL, user research, PRDs, and product metrics."
    );
    setJd(
      "We are hiring an Associate Product Manager (APM) to build consumer-scale products. You will partner with engineering and design to solve ambiguous user problems, define north-star and guardrail metrics, and ship high-impact features."
    );
  };

  const startInterview = async () => {
    if (!apiKey && !hasServerKey) {
      alert("Please add your free Gemini or OpenRouter API key in 'API Key & Settings' to start.");
      setSettingsOpen(true);
      return;
    }

    let currentRole = role;
    let currentRound = round;
    let currentResume = resume.trim();
    let currentJd = jd.trim();

    if (!currentResume && !currentJd) {
      currentRole = "Associate Product Manager (APM)";
      currentRound = "Product Sense";
      currentResume =
        "Product Management aspirant with 2 years of experience in B2C operations and product analytics. Built a Voice of Customer Copilot using Gemini API that clustered 200+ app reviews into pain points with source citations.";
      currentJd =
        "We are hiring an Associate Product Manager (APM) to build consumer-scale products, define north-star and guardrail metrics, and ship high-impact features.";
      setRole(currentRole);
      setRound(currentRound);
      setResume(currentResume);
      setJd(currentJd);
    }

    setIsPreparing(true);
    try {
      const res = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: currentRole,
          round: currentRound,
          resume: currentResume,
          jd: currentJd,
          provider,
          apiKey,
          model
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP_${res.status}`);

      const askedCompany = data.company || "PM";
      const askedRound = data.round || currentRound;
      setCompany(askedCompany);
      setActiveRound(askedRound);
      setQ1(data);
      setEvaluation(null);
      setFlagMessage("");

      const openingMsg = `${data.question}\n\nBefore you dive into a solution, do you have any clarifying questions?`;
      setChatHistory([{ sender: "interviewer", text: openingMsg }]);

      if (duration > 0) {
        setTimerEnabled(true);
        setRemainingSeconds(duration * 60);
        setTimerPaused(false);
      } else {
        setTimerEnabled(false);
        setRemainingSeconds(0);
      }
      setPage("interview");
    } catch (err) {
      alert(`Could not start interview (${err.message}). Please check your API key in Settings.`);
    } finally {
      setIsPreparing(false);
    }
  };

  const handleSendMessage = async (msg) => {
    const prevHistory = chatHistory;
    const nextHistory = [...prevHistory, { sender: "candidate", text: msg }];
    setChatHistory(nextHistory);
    setIsBusy(true);
    setBusyLabel("Interviewer is responding...");

    try {
      const res = await fetch("/api/interview/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company,
          role,
          round: activeRound,
          chatHistory: nextHistory,
          provider,
          apiKey,
          model
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP_${res.status}`);
      setChatHistory([...nextHistory, { sender: "interviewer", text: data.reply }]);
      return true;
    } catch (err) {
      setChatHistory(prevHistory);
      alert(`AI response failed (${err.message}). Your message was restored so you can retry.`);
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const handleFinishInterview = async (draftText) => {
    const finalHistory = draftText
      ? [...chatHistory, { sender: "candidate", text: draftText }]
      : chatHistory;
    if (draftText) setChatHistory(finalHistory);

    setIsBusy(true);
    setBusyLabel("Evaluating your clarifying questions, structure, and business impact...");

    try {
      const res = await fetch("/api/interview/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company,
          role,
          round: activeRound,
          chatHistory: finalHistory,
          provider,
          apiKey,
          model
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP_${res.status}`);
      setEvaluation(data);
    } catch (err) {
      alert(`Evaluation failed (${err.message}). Please check your API key and try again.`);
    } finally {
      setIsBusy(false);
    }
  };

  const handleFlagFeedback = () => {
    if (!evaluation) return;
    const nextFlags = [
      {
        timestamp: new Date().toISOString(),
        company,
        role,
        round: activeRound,
        question: q1?.question,
        overallScore: evaluation.overallScore,
        reason: "User flagged feedback as inaccurate or generic"
      },
      ...flaggedLog
    ].slice(0, 20);
    setFlaggedLog(nextFlags);
    localStorage.setItem(STORAGE_KEYS.FLAGS, JSON.stringify(nextFlags));
    setFlagMessage("Logged to Rubric & Guardrails Failure Log! Review it anytime in 'Rubric & Guardrails'.");
  };

  const handleExportSession = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      company,
      role,
      round: activeRound,
      question: q1,
      chatHistory,
      evaluation
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pm-interview-chat-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-5">
      <Header
        hasKey={Boolean(apiKey)}
        hasServerKey={hasServerKey}
        provider={provider}
        model={model}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenEvals={() => setEvalsOpen(true)}
      />

      {page === "setup" ? (
        <SetupPage
          role={role}
          setRole={setRole}
          round={round}
          setRound={setRound}
          resume={resume}
          setResume={setResume}
          jd={jd}
          setJd={setJd}
          voiceMode={voiceMode}
          setVoiceMode={setVoiceMode}
          duration={duration}
          setDuration={setDuration}
          isPreparing={isPreparing}
          onLoadSample={loadSampleProfile}
          onStartInterview={startInterview}
        />
      ) : (
        <InterviewPage
          role={role}
          activeRound={activeRound}
          company={company}
          chatHistory={chatHistory}
          voiceMode={voiceMode}
          remainingSeconds={remainingSeconds}
          timerEnabled={timerEnabled}
          timerPaused={timerPaused}
          onTogglePause={() => setTimerPaused((p) => !p)}
          onBackToSetup={() => setPage("setup")}
          onSendMessage={handleSendMessage}
          onFinishInterview={handleFinishInterview}
          onNewQuestion={startInterview}
          isBusy={isBusy}
          busyLabel={busyLabel}
          evaluation={evaluation}
          onFlagFeedback={handleFlagFeedback}
          flagMessage={flagMessage}
          onExportSession={handleExportSession}
        />
      )}

      <SettingsModal
        open={settingsOpen}
        provider={provider}
        apiKey={apiKey}
        model={model}
        onClose={() => setSettingsOpen(false)}
        onSave={({ provider: p, apiKey: k, model: m }) => {
          setProvider(p);
          setApiKey(k);
          setModel(m);
          localStorage.setItem(STORAGE_KEYS.PROVIDER, p);
          if (k) localStorage.setItem(STORAGE_KEYS.API_KEY, k);
          else localStorage.removeItem(STORAGE_KEYS.API_KEY);
          localStorage.setItem(STORAGE_KEYS.MODEL, m);
        }}
        onClear={() => {
          setApiKey("");
          localStorage.removeItem(STORAGE_KEYS.API_KEY);
          localStorage.removeItem(STORAGE_KEYS.PROVIDER);
        }}
      />

      <EvalsModal
        open={evalsOpen}
        evalStatus={evalStatus}
        flaggedLog={flaggedLog}
        onClose={() => setEvalsOpen(false)}
      />
    </div>
  );
}
