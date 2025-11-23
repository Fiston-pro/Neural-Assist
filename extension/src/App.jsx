import React, { useState, useEffect } from 'react';
import { Sparkles, Book, CheckCircle, AlertCircle, RefreshCw, Zap, Cpu, Terminal, Layers, ArrowRight } from 'lucide-react';

function App() {
    const [loading, setLoading] = useState(false);
    const [context, setContext] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [error, setError] = useState(null);

    const fetchContext = async () => {
        setLoading(true);
        setError(null);
        setAnalysis(null);
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab?.id) throw new Error("No active tab");

            const response = await chrome.tabs.sendMessage(tab.id, { action: "GET_SCREEN_CONTEXT" });
            setContext(response);

            await analyzePage(response);

        } catch (err) {
            console.error(err);
            setError("Connection failed. Please refresh the page.");
            setLoading(false);
        }
    };

    const analyzePage = async (screenContext) => {
        try {
            const res = await fetch('http://localhost:8000/assist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    context: screenContext
                })
            });

            if (!res.ok) throw new Error("Backend error");

            const data = await res.json();
            setAnalysis(data);
        } catch (err) {
            setError("AI Core Unreachable.");
        } finally {
            setLoading(false);
        }
    };

    // --- Smart Renderer ---
    const renderSolution = (solution) => {
        if (!solution) return null;

        // 1. Handle Object/Array (Structured Data)
        if (typeof solution === 'object') {
            // If it's a list of items (e.g. Quiz Questions)
            if (Array.isArray(solution)) {
                return (
                    <div className="space-y-3">
                        {solution.map((item, i) => (
                            <div key={i} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-3 backdrop-blur-sm hover:border-cyan-500/30 transition-colors">
                                {/* Try to render generic object fields */}
                                {Object.entries(item).map(([k, v]) => (
                                    <div key={k} className="mb-1 last:mb-0">
                                        <span className="text-xs font-bold text-slate-500 uppercase mr-2">{k.replace(/_/g, ' ')}:</span>
                                        <span className="text-sm text-slate-200">{String(v)}</span>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                );
            }

            // If it's a single object (e.g. Key-Value pairs)
            return (
                <div className="grid gap-3">
                    {Object.entries(solution).map(([key, value], i) => (
                        <div key={i} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-3 flex flex-col">
                            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider mb-1">{key.replace(/_/g, ' ')}</span>
                            <div className="text-sm text-slate-200 font-light">
                                {typeof value === 'string' ? value : JSON.stringify(value)}
                            </div>
                        </div>
                    ))}
                </div>
            );
        }

        // 2. Handle String (Text with simple formatting)
        // Simple markdown-like parser for bolding **text**
        const parts = solution.split(/(\*\*.*?\*\*)/g);
        return (
            <div className="text-sm text-slate-300 leading-relaxed font-light space-y-2">
                {solution.split('\n').map((line, i) => (
                    <p key={i} className="min-h-[1rem]">
                        {line.split(/(\*\*.*?\*\*)/g).map((part, j) =>
                            part.startsWith('**') && part.endsWith('**')
                                ? <strong key={j} className="text-cyan-300 font-semibold">{part.slice(2, -2)}</strong>
                                : part
                        )}
                    </p>
                ))}
            </div>
        );
    };

    return (
        <div className="w-full h-screen bg-gradient-to-br from-slate-950 via-[#0f172a] to-slate-950 text-slate-200 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-100">

            {/* Futuristic Background Elements */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-600/10 rounded-full blur-[100px]" />
            </div>

            {/* Header */}
            <header className="relative bg-slate-900/40 backdrop-blur-xl border-b border-white/5 p-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="absolute inset-0 bg-cyan-500 blur-md opacity-20 animate-pulse" />
                        <div className="relative p-2 bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-white/10 shadow-lg">
                            <Cpu size={18} className="text-cyan-400" />
                        </div>
                    </div>
                    <div>
                        <h1 className="font-bold text-sm tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
                            Neural<span className="text-cyan-400">Assist</span>
                        </h1>
                        <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] text-emerald-500/80 font-medium tracking-wider">ONLINE</span>
                        </div>
                    </div>
                </div>

                <button
                    onClick={fetchContext}
                    disabled={loading}
                    className={`
            group relative p-2.5 rounded-xl transition-all duration-300 border border-white/5
            ${loading
                            ? 'bg-cyan-500/10 text-cyan-300 cursor-wait'
                            : 'hover:bg-white/5 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/30 hover:shadow-[0_0_15px_rgba(6,182,212,0.15)]'}
          `}
                >
                    <RefreshCw size={18} className={`relative z-10 ${loading ? "animate-spin" : ""}`} />
                </button>
            </header>

            {/* Main Content */}
            <main className="relative flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent z-0">

                {error && (
                    <div className="bg-red-500/10 text-red-400 p-4 rounded-2xl text-xs border border-red-500/20 flex items-center gap-3 backdrop-blur-md shadow-lg">
                        <AlertCircle size={16} className="shrink-0" />
                        <span className="font-medium">{error}</span>
                    </div>
                )}

                {!context && !loading && !error && (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-slate-600 space-y-6 animate-in fade-in duration-700">
                        <div className="relative group">
                            <div className="absolute inset-0 bg-cyan-500/20 rounded-full blur-xl group-hover:bg-cyan-500/30 transition-all duration-500" />
                            <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center shadow-2xl">
                                <Terminal size={32} className="text-slate-500 group-hover:text-cyan-400 transition-colors duration-300" />
                            </div>
                        </div>
                        <div className="text-center space-y-1">
                            <p className="text-sm font-medium text-slate-400 tracking-wide">SYSTEM STANDBY</p>
                            <p className="text-xs text-slate-600">Awaiting Neural Input</p>
                        </div>
                    </div>
                )}

                {analysis && (
                    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">

                        {/* Task Detection Banner */}
                        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 backdrop-blur-md p-1">
                            <div className={`absolute left-0 top-0 bottom-0 w-1 ${analysis.task_detected ? 'bg-cyan-500' : 'bg-slate-700'}`} />
                            <div className="flex items-center justify-between px-4 py-2">
                                <div className="flex items-center gap-3">
                                    <Layers size={14} className={analysis.task_detected ? "text-cyan-400" : "text-slate-500"} />
                                    <span className="text-xs font-bold tracking-widest uppercase text-slate-300">
                                        {analysis.task_detected ? analysis.task_type : "IDLE"}
                                    </span>
                                </div>
                                {analysis.task_detected && (
                                    <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-medium">
                                        DETECTED
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Main Solution Card */}
                        {analysis.solution && (
                            <section className="relative group">
                                <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 rounded-3xl blur opacity-50 group-hover:opacity-75 transition duration-500" />
                                <div className="relative bg-slate-900/80 rounded-2xl border border-white/10 overflow-hidden backdrop-blur-xl">

                                    {/* Card Header */}
                                    <div className="bg-white/5 p-4 border-b border-white/5 flex items-center gap-2">
                                        <Sparkles size={14} className="text-cyan-400" />
                                        <h2 className="font-bold text-slate-200 text-xs uppercase tracking-wider">
                                            Analysis Output
                                        </h2>
                                    </div>

                                    {/* Card Content */}
                                    <div className="p-5">
                                        {renderSolution(analysis.solution)}
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* Summary (Fallback) */}
                        {!analysis.solution && analysis.summary && (
                            <section className="bg-slate-900/40 rounded-2xl border border-white/5 p-5 backdrop-blur-md">
                                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Summary</h3>
                                <p className="text-sm text-slate-400 font-light leading-relaxed">{analysis.summary}</p>
                            </section>
                        )}

                        {/* Actions Grid */}
                        {analysis.suggested_actions.length > 0 && (
                            <section className="space-y-3">
                                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Recommended Actions</h3>
                                <div className="grid gap-2">
                                    {analysis.suggested_actions.map((action, i) => (
                                        <button key={i} className="group flex items-center justify-between w-full p-3 rounded-xl bg-slate-900/40 border border-white/5 hover:bg-white/5 hover:border-cyan-500/30 transition-all text-left">
                                            <div className="flex items-center gap-3">
                                                <div className="w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                                    <CheckCircle size={12} className="text-emerald-400" />
                                                </div>
                                                <span className="text-xs text-slate-300 group-hover:text-white transition-colors">{action}</span>
                                            </div>
                                            <ArrowRight size={12} className="text-slate-600 group-hover:text-cyan-400 -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all" />
                                        </button>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Knowledge Base */}
                        {analysis.relevant_docs.length > 0 && (
                            <section className="bg-slate-900/20 rounded-2xl border border-white/5 overflow-hidden">
                                <div className="bg-white/5 p-3 border-b border-white/5 flex items-center gap-2">
                                    <Book size={12} className="text-slate-500" />
                                    <h2 className="font-bold text-slate-500 text-[10px] uppercase tracking-wider">Knowledge Base</h2>
                                </div>
                                <div className="divide-y divide-white/5">
                                    {analysis.relevant_docs.map((doc, i) => (
                                        <div key={i} className="p-3 hover:bg-white/5 transition-colors cursor-help">
                                            <div className="text-[10px] font-medium text-indigo-400 mb-1 flex items-center gap-1">
                                                <div className="w-1 h-1 rounded-full bg-indigo-500" />
                                                {doc.source}
                                            </div>
                                            <p className="text-[10px] text-slate-500 line-clamp-2">{doc.content}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;
