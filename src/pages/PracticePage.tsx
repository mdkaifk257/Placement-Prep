import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Building2, Briefcase, FileText, Sparkles, AlertCircle, Info } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { runAnalysis } from '../lib/analyzer';
import { saveAnalysis } from '../lib/storage';

const JD_MIN_CHARS = 200;

export const Practice = () => {
    const navigate = useNavigate();
    const [company, setCompany] = useState('');
    const [role, setRole] = useState('');
    const [jdText, setJdText] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState('');

    const charCount = jdText.length;
    const isShort = charCount > 0 && charCount < JD_MIN_CHARS;

    const handleAnalyze = () => {
        if (!jdText.trim()) {
            setError('Please paste a job description to analyze.');
            return;
        }
        setError('');
        setIsAnalyzing(true);

        setTimeout(() => {
            const entry = runAnalysis(company.trim(), role.trim(), jdText.trim());
            saveAnalysis(entry);
            setIsAnalyzing(false);
            navigate('/assessments');
        }, 600);
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Analyze Job Description</h1>
                <p className="text-slate-500 mt-1">Paste a JD to get a personalized preparation plan, skill breakdown, and interview questions.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Search className="w-5 h-5 text-indigo-600" />
                        Job Details
                    </CardTitle>
                    <CardDescription>Enter the company, role, and full job description text.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    <Building2 className="w-4 h-4 inline mr-1.5 text-slate-400" />
                                    Company Name <span className="text-slate-400 font-normal">(optional)</span>
                                </label>
                                <input
                                    type="text"
                                    value={company}
                                    onChange={(e) => setCompany(e.target.value)}
                                    placeholder="e.g. Google, Infosys, TCS"
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    <Briefcase className="w-4 h-4 inline mr-1.5 text-slate-400" />
                                    Role / Position <span className="text-slate-400 font-normal">(optional)</span>
                                </label>
                                <input
                                    type="text"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    placeholder="e.g. Software Engineer, SDE-1"
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                <FileText className="w-4 h-4 inline mr-1.5 text-slate-400" />
                                Job Description <span className="text-red-400">*</span>
                            </label>
                            <textarea
                                value={jdText}
                                onChange={(e) => { setJdText(e.target.value); setError(''); }}
                                placeholder="Paste the full job description here..."
                                rows={12}
                                className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm resize-none leading-relaxed"
                            />
                            <div className="flex justify-between items-center mt-1.5">
                                <span className={`text-xs ${charCount > 800 ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                                    {charCount} characters {charCount > 800 && '✓ (bonus +10 score)'}
                                </span>
                                {error && (
                                    <span className="text-xs text-red-500 font-medium flex items-center gap-1">
                                        <AlertCircle className="w-3 h-3" /> {error}
                                    </span>
                                )}
                            </div>

                            {/* Short JD warning */}
                            {isShort && (
                                <div className="flex items-start gap-2.5 mt-3 px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-200">
                                    <Info className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                                    <p className="text-xs text-amber-700 leading-relaxed">
                                        This JD is too short to analyze deeply. Paste the full JD for better output.
                                    </p>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleAnalyze}
                            disabled={isAnalyzing}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all text-sm font-semibold shadow-sm"
                        >
                            {isAnalyzing ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4" />
                                    Analyze & Generate Plan
                                </>
                            )}
                        </button>
                    </div>
                </CardContent>
            </Card>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">How it works</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                        { step: '1', text: 'Paste a job description' },
                        { step: '2', text: 'Skills are extracted automatically' },
                        { step: '3', text: 'Get a prep plan, checklist & questions' },
                    ].map((s) => (
                        <div key={s.step} className="flex items-center gap-3 text-sm text-slate-600">
                            <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold flex-shrink-0">{s.step}</div>
                            {s.text}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
