import { useState } from "react";
import { Analytics } from "@vercel/analytics/react";

function App() {
  const [resume, setResume] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (resume.trim().length < 200) {
      setError("Your resume must contain at least 200 characters.");
      return;
    }
  
    setError("");
    setLoading(true);
    setResult(null);
  
    try {
      const response = await fetch("/api/roast", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resume,
        }),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }
  
      console.log("AI RESULT:", data);
      setResult(data);
    } catch (error) {
      console.error(error);
      setError(error.message || "Failed to roast your resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 pb-12 pt-20 text-center">
        <div className="mb-5 inline-flex rounded-full border border-fuchsia-400/30 bg-fuchsia-400/10 px-4 py-2 text-sm text-fuchsia-300">
          ✨ AI-powered resume feedback
        </div>

        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
          AI Resume{" "}
          <span className="text-fuchsia-400">Roaster</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-400">
          Paste your resume below and let AI roast it honestly.
          Get practical feedback to make your resume stronger.
        </p>
      </section>

      {/* Input */}
      <main className="mx-auto max-w-3xl px-6 pb-20">
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <label
              htmlFor="resume"
              className="text-sm font-semibold text-slate-200"
            >
              Your Resume
            </label>

            <span
              className={
                resume.length < 200
                  ? "text-sm text-slate-500"
                  : "text-sm text-emerald-400"
              }
            >
              {resume.length} / 200 minimum
            </span>
          </div>

          <textarea
            id="resume"
            value={resume}
            onChange={(e) => {
              setResume(e.target.value);
              setError("");
            }}
            placeholder="Paste your resume here..."
            rows={14}
            className="w-full resize-none rounded-2xl border border-white/10 bg-slate-900 p-5 text-sm leading-7 text-white outline-none placeholder:text-slate-600 focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-400/20"
          />

          {error && (
            <p className="mt-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-2xl bg-fuchsia-500 px-6 py-4 font-semibold transition hover:bg-fuchsia-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Roasting your resume...
              </span>
            ) : (
              "🔥 Roast My Resume"
            )}
          </button>
        </form>

        {/* Results */}
        {result && (
          <section className="mt-8 animate-[fadeIn_0.6s_ease-out] rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-fuchsia-400">
                  ROAST RESULTS
                </p>
                
                <h2 className="mt-1 text-2xl font-bold">
                  Your Resume Score
                </h2>
              </div>
              
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-fuchsia-400/40 bg-fuchsia-400/10">
                <span className="text-2xl font-bold text-fuchsia-300">
                  {result.score}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/70 p-5">
              <h3 className="mb-2 font-semibold">
                🔥 The Verdict
              </h3>

              <p className="leading-7 text-slate-400">
                {result.summary}
              </p>
            </div>

            <div className="mt-6">
              <h3 className="mb-3 font-semibold text-emerald-400">
                ✓ What You're Doing Well
              </h3>

              <ul className="space-y-2">
                {result.strengths.map((strength, index) => (
                  <li
                    key={index}
                    className="rounded-xl bg-emerald-400/5 px-4 py-3 text-sm text-slate-300"
                  >
                    {strength}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6">
              <h3 className="mb-3 font-semibold text-orange-400">
                ⚡ What Needs Improvement
              </h3>

              <ul className="space-y-2">
                {result.improvements.map((improvement, index) => (
                  <li
                    key={index}
                    className="rounded-xl bg-orange-400/5 px-4 py-3 text-sm text-slate-300"
                  >
                    {improvement}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
      <Analytics />
    </div>
  );
}

export default App;