import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Building2, Briefcase, Trash2, ChevronRight, Search, BarChart3, AlertTriangle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { getHistoryWithStatus, deleteAnalysisById, setLatestAnalysis } from '../lib/storage';
import { allSkillsFlat } from '../lib/analyzer';
import type { AnalysisEntry } from '../lib/analyzer';

export const Resources = () => {
    const navigate = useNavigate();
    const { entries: initialHistory, hasCorrupted: initialCorrupted } = getHistoryWithStatus();
    const [history, setHistory] = useState<AnalysisEntry[]>(initialHistory);
    const [hasCorrupted] = useState(initialCorrupted);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredHistory = history.filter((entry) => {
        const q = searchTerm.toLowerCase();
        return (
            entry.company.toLowerCase().includes(q) ||
            entry.role.toLowerCase().includes(q) ||
            entry.jdText.toLowerCase().includes(q)
        );
    });

    const handleView = (entry: AnalysisEntry) => {
        setLatestAnalysis(entry);
        navigate('/assessments');
    };

    const handleDelete = (id: string) => {
        deleteAnalysisById(id);
        setHistory(getHistoryWithStatus().entries);
    };

    const formatDate = (iso: string) => {
        const d = new Date(iso);
        return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) +
            ' · ' +
            d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-700 bg-emerald-50 ring-emerald-200';
        if (score >= 60) return 'text-indigo-700 bg-indigo-50 ring-indigo-200';
        return 'text-amber-700 bg-amber-50 ring-amber-200';
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Analysis History</h1>
                    <p className="text-slate-500 mt-1">Review your past job description analyses.</p>
                </div>
                <button
                    onClick={() => navigate('/practice')}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm text-sm font-medium"
                >
                    <Search className="w-4 h-4" />
                    New Analysis
                </button>
            </div>

            {/* Corrupted entry warning */}
            {hasCorrupted && (
                <div className="flex items-start gap-2.5 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-amber-700">
                        One saved entry couldn't be loaded. Create a new analysis.
                    </p>
                </div>
            )}

            {history.length > 0 && (
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by company, role, or keywords..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                    />
                </div>
            )}

            {filteredHistory.length === 0 ? (
                <Card>
                    <CardContent className="py-16">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <BarChart3 className="w-8 h-8 text-slate-300" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-700 mb-1">
                                {history.length === 0 ? 'No analyses yet' : 'No results found'}
                            </h3>
                            <p className="text-sm text-slate-500 mb-6">
                                {history.length === 0
                                    ? 'Paste a job description in the Analyze page to get started.'
                                    : 'Try adjusting your search terms.'}
                            </p>
                            {history.length === 0 && (
                                <button
                                    onClick={() => navigate('/practice')}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                                >
                                    <Search className="w-4 h-4" />
                                    Analyze Your First JD
                                </button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {filteredHistory.map((entry) => (
                        <div
                            key={entry.id}
                            className="group bg-white rounded-xl border border-slate-200 p-5 hover:border-indigo-100 hover:shadow-md transition-all cursor-pointer"
                            onClick={() => handleView(entry)}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-1.5">
                                        {entry.company && (
                                            <span className="flex items-center gap-1 text-sm font-semibold text-slate-800">
                                                <Building2 className="w-4 h-4 text-slate-400" />
                                                {entry.company}
                                            </span>
                                        )}
                                        {entry.role && (
                                            <span className="flex items-center gap-1 text-sm text-slate-600">
                                                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                                                {entry.role}
                                            </span>
                                        )}
                                        {!entry.company && !entry.role && (
                                            <span className="text-sm text-slate-500 italic">Untitled Analysis</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="flex items-center gap-1 text-xs text-slate-400">
                                            <Clock className="w-3 h-3" />
                                            {formatDate(entry.createdAt)}
                                        </span>
                                        <span className="text-xs text-slate-400">·</span>
                                        <span className="text-xs text-slate-500">
                                            {allSkillsFlat(entry.extractedSkills).length} skills detected
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 ml-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold ring-1 ${getScoreColor(entry.finalScore)}`}>
                                        {entry.finalScore}
                                    </div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDelete(entry.id); }}
                                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
