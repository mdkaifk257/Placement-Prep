import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Target,
    Tag,
    ListChecks,
    CalendarDays,
    HelpCircle,
    ChevronDown,
    ChevronUp,
    ArrowLeft,
    Building2,
    Briefcase,
    CheckCircle2,
    Circle,
    Search,
    Copy,
    Download,
    Check,
    Zap,
    AlertTriangle,
    Info,
    Users,
    MapPin
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { getLatestAnalysis, updateAnalysisById } from '../lib/storage';
import { allSkillsFlat, computeFinalScore, CATEGORY_LABELS } from '../lib/analyzer';
import type { AnalysisEntry, ExtractedSkills } from '../lib/analyzer';

// ─── Score Circle ────────────────────────────────────────────────────────────

const ScoreCircle = ({ score }: { score: number }) => {
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    const color = score >= 80 ? '#059669' : score >= 60 ? '#4f46e5' : '#d97706';

    return (
        <div className="relative inline-flex items-center justify-center">
            <svg className="w-40 h-40 -rotate-90 transform">
                <circle strokeWidth="10" stroke="#f1f5f9" fill="transparent" r={radius} cx="80" cy="80" />
                <circle
                    style={{ strokeDasharray: circumference, strokeDashoffset: offset, stroke: color }}
                    className="transition-all duration-700 ease-out"
                    strokeWidth="10"
                    strokeLinecap="round"
                    fill="transparent"
                    r={radius}
                    cx="80"
                    cy="80"
                />
            </svg>
            <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold text-slate-800 transition-all duration-300">{score}</span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">/ 100</span>
            </div>
        </div>
    );
};

// ─── Category Color Map ──────────────────────────────────────────────────────

const CATEGORY_COLORS: Record<string, string> = {
    coreCS: 'bg-blue-50 text-blue-700 ring-blue-200',
    languages: 'bg-violet-50 text-violet-700 ring-violet-200',
    web: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    data: 'bg-amber-50 text-amber-700 ring-amber-200',
    cloud: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
    testing: 'bg-rose-50 text-rose-700 ring-rose-200',
    other: 'bg-slate-50 text-slate-600 ring-slate-200',
};

// ─── Copy Button Helper ──────────────────────────────────────────────────────

const CopyButton = ({ text, label }: { text: string; label: string }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-indigo-200 hover:text-indigo-600 transition-all"
        >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : label}
        </button>
    );
};

// ─── Export Helpers ───────────────────────────────────────────────────────────

function formatPlanText(entry: AnalysisEntry): string {
    return entry.plan7Days.map((d) =>
        `${d.day}: ${d.focus}\n${d.tasks.map((t, i) => `  ${i + 1}. ${t}`).join('\n')}`
    ).join('\n\n');
}

function formatChecklistText(entry: AnalysisEntry): string {
    return entry.checklist.map((r, idx) =>
        `Round ${idx + 1}: ${r.roundTitle}\n${r.items.map((it) => `  [ ] ${it}`).join('\n')}`
    ).join('\n\n');
}

function formatQuestionsText(entry: AnalysisEntry): string {
    return entry.questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
}

function formatFullExport(entry: AnalysisEntry, liveScore: number, confidenceMap: Record<string, 'know' | 'practice'>): string {
    const header = `PLACEMENT PREP ANALYSIS\n${'='.repeat(40)}\nCompany: ${entry.company || 'N/A'}\nRole: ${entry.role || 'N/A'}\nReadiness Score: ${liveScore}/100\nDate: ${new Date(entry.createdAt).toLocaleDateString()}\n`;

    const skillEntries = (Object.keys(entry.extractedSkills) as (keyof ExtractedSkills)[])
        .filter(k => entry.extractedSkills[k].length > 0)
        .map(k => `${CATEGORY_LABELS[k]}: ${entry.extractedSkills[k].map(s => `${s} (${confidenceMap[s] === 'know' ? 'I know' : 'Need practice'})`).join(', ')}`);

    return [
        header,
        `\nSKILLS\n${'-'.repeat(20)}\n${skillEntries.join('\n')}`,
        `\n7-DAY PLAN\n${'-'.repeat(20)}\n${formatPlanText(entry)}`,
        `\nROUND CHECKLIST\n${'-'.repeat(20)}\n${formatChecklistText(entry)}`,
        `\nINTERVIEW QUESTIONS\n${'-'.repeat(20)}\n${formatQuestionsText(entry)}`,
    ].join('\n');
}

// ─── Main Component ──────────────────────────────────────────────────────────

export const Assessments = () => {
    const navigate = useNavigate();
    const [entry, setEntry] = useState<AnalysisEntry | null>(null);
    const [confidenceMap, setConfidenceMap] = useState<Record<string, 'know' | 'practice'>>({});
    const [liveScore, setLiveScore] = useState(0);
    const [openRounds, setOpenRounds] = useState<Record<string, boolean>>({});
    const [openDays, setOpenDays] = useState<Record<string, boolean>>({ 'Day 1': true });

    // Load entry and initialize
    useEffect(() => {
        const data = getLatestAnalysis();
        if (!data) return;
        setEntry(data);

        // Use persisted confidence map or default
        setConfidenceMap(data.skillConfidenceMap || {});
        setLiveScore(data.finalScore);

        // Open first round by default
        if (data.checklist.length > 0) {
            setOpenRounds({ [data.checklist[0].roundTitle]: true });
        }
    }, []);

    // Recalculate live score whenever confidenceMap changes
    useEffect(() => {
        if (!entry) return;
        const score = computeFinalScore(entry.baseScore, entry.extractedSkills, confidenceMap);
        setLiveScore(score);
    }, [confidenceMap, entry]);

    // Persist changes to localStorage
    const persistEntry = useCallback((newMap: Record<string, 'know' | 'practice'>, currentEntry: AnalysisEntry) => {
        const newFinalScore = computeFinalScore(currentEntry.baseScore, currentEntry.extractedSkills, newMap);
        const updatedEntry: AnalysisEntry = {
            ...currentEntry,
            skillConfidenceMap: newMap,
            finalScore: newFinalScore,
            updatedAt: new Date().toISOString(),
        };
        updateAnalysisById(currentEntry.id, updatedEntry);
    }, []);

    const toggleSkillConfidence = (skill: string) => {
        if (!entry) return;
        const next = confidenceMap[skill] === 'know' ? 'practice' : 'know';
        const newMap = { ...confidenceMap, [skill]: next as 'know' | 'practice' };
        setConfidenceMap(newMap);
        persistEntry(newMap, entry);
    };

    const handleDownloadTxt = () => {
        if (!entry) return;
        const text = formatFullExport(entry, liveScore, confidenceMap);
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `prep-plan-${entry.company || 'analysis'}-${new Date().toISOString().slice(0, 10)}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    if (!entry) {
        return (
            <div className="max-w-3xl mx-auto">
                <Card>
                    <CardContent className="py-16">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Search className="w-8 h-8 text-slate-300" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-700 mb-1">No analysis found</h3>
                            <p className="text-sm text-slate-500 mb-6">Analyze a job description first to see your results.</p>
                            <button
                                onClick={() => navigate('/practice')}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                            >
                                <Search className="w-4 h-4" />
                                Analyze a JD
                            </button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const allSkills = allSkillsFlat(entry.extractedSkills);
    const hasSkills = allSkills.length > 0;
    const practiceSkills = allSkills.filter(s => confidenceMap[s] === 'practice');
    const topWeakSkills = practiceSkills.slice(0, 3);

    // Build display entries (skip empty categories)
    const skillDisplayEntries = (Object.keys(entry.extractedSkills) as (keyof ExtractedSkills)[])
        .filter(k => entry.extractedSkills[k].length > 0)
        .map(k => ({ key: k, label: CATEGORY_LABELS[k], skills: entry.extractedSkills[k] }));

    const toggleRound = (r: string) => setOpenRounds((p) => ({ ...p, [r]: !p[r] }));
    const toggleDay = (d: string) => setOpenDays((p) => ({ ...p, [d]: !p[d] }));

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 transition-colors mb-2">
                        <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                    <h1 className="text-3xl font-bold text-slate-900">Analysis Results</h1>
                    <div className="flex items-center gap-3 mt-1.5">
                        {entry.company && (
                            <span className="flex items-center gap-1 text-sm text-slate-600">
                                <Building2 className="w-4 h-4 text-slate-400" /> {entry.company}
                            </span>
                        )}
                        {entry.role && (
                            <span className="flex items-center gap-1 text-sm text-slate-600">
                                <Briefcase className="w-4 h-4 text-slate-400" /> {entry.role}
                            </span>
                        )}
                    </div>
                </div>
                <button
                    onClick={() => navigate('/practice')}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm text-sm font-medium"
                >
                    <Search className="w-4 h-4" />
                    New Analysis
                </button>
            </div>

            {/* Score + Skills Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Target className="w-5 h-5 text-indigo-600" />
                            Readiness Score
                        </CardTitle>
                        <CardDescription>Updates live as you rate your skills</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center py-6">
                        <ScoreCircle score={liveScore} />
                        <p className="text-sm text-slate-500 mt-4">
                            {liveScore >= 80 ? 'Excellent! You are well prepared.' :
                                liveScore >= 60 ? 'Good progress. Keep filling the gaps.' :
                                    'Getting started. Follow the plan below.'}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-slate-400">Base: {entry.baseScore}</span>
                            <span className="text-xs text-slate-300">|</span>
                            <span className={`text-xs font-medium ${liveScore >= entry.baseScore ? 'text-emerald-600' : 'text-amber-600'}`}>
                                {liveScore >= entry.baseScore ? '+' : ''}{liveScore - entry.baseScore} from self-assessment
                            </span>
                        </div>
                    </CardContent>
                </Card>

                {/* Interactive Skills */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Tag className="w-5 h-5 text-indigo-600" />
                            Skills Self-Assessment
                        </CardTitle>
                        <CardDescription>Toggle each skill to update your readiness score</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {hasSkills ? (
                            <div className="space-y-4">
                                {skillDisplayEntries.map(({ key, label, skills }) => (
                                    <div key={key}>
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">{label}</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {skills.map((s) => {
                                                const isKnown = confidenceMap[s] === 'know';
                                                return (
                                                    <button
                                                        key={s}
                                                        onClick={() => toggleSkillConfidence(s)}
                                                        className={`group relative px-2.5 py-1 rounded-lg text-xs font-semibold ring-1 transition-all cursor-pointer ${isKnown
                                                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-300 shadow-sm'
                                                            : CATEGORY_COLORS[key] || 'bg-slate-50 text-slate-600 ring-slate-200'
                                                            }`}
                                                    >
                                                        <span className="flex items-center gap-1.5">
                                                            {isKnown && <CheckCircle2 className="w-3 h-3" />}
                                                            {s}
                                                        </span>
                                                        <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-slate-800 text-white text-[10px] rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                                            {isKnown ? 'Click: Need practice' : 'Click: I know this'}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-6">
                                <p className="text-sm text-slate-500">No specific skills detected.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Company Intel */}
            {entry.companyIntel && (
                <div className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-indigo-600" />
                                Company Intel
                            </CardTitle>
                            <CardDescription>Heuristic analysis based on company profile</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-5">
                                <div className="flex flex-wrap gap-4">
                                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-100">
                                        <Building2 className="w-4 h-4 text-slate-400" />
                                        <span className="text-sm font-semibold text-slate-700">{entry.companyIntel.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-100">
                                        <MapPin className="w-4 h-4 text-slate-400" />
                                        <span className="text-sm text-slate-600">{entry.companyIntel.industry}</span>
                                    </div>
                                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${entry.companyIntel.size === 'Enterprise' ? 'bg-blue-50 border-blue-200 text-blue-700' :
                                        entry.companyIntel.size === 'Mid-size' ? 'bg-violet-50 border-violet-200 text-violet-700' :
                                            'bg-amber-50 border-amber-200 text-amber-700'
                                        }`}>
                                        <Users className="w-4 h-4" />
                                        <span className="text-sm font-semibold">{entry.companyIntel.size}</span>
                                        <span className="text-xs opacity-75">({entry.companyIntel.sizeLabel})</span>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Typical Hiring Focus</h4>
                                    <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-3 border border-slate-100">
                                        {entry.companyIntel.hiringFocus}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Round Timeline */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ListChecks className="w-5 h-5 text-indigo-600" />
                                Expected Round Flow
                            </CardTitle>
                            <CardDescription>
                                Mapped from {entry.companyIntel.size.toLowerCase()} hiring patterns + detected skills
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="relative">
                                <div className="absolute left-[19px] top-4 bottom-4 w-px bg-indigo-100" />
                                <div className="space-y-6">
                                    {entry.companyIntel.rounds.map((r, idx) => (
                                        <div key={r.round} className="relative flex gap-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0 z-10 ${idx === 0 ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' :
                                                'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                                }`}>
                                                R{r.round}
                                            </div>
                                            <div className="flex-1 pb-2">
                                                <h4 className="text-sm font-semibold text-slate-800 mb-1">{r.title}</h4>
                                                <p className="text-xs text-slate-500 leading-relaxed">{r.why}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-start gap-2 mt-6 pt-4 border-t border-slate-100">
                                <Info className="w-4 h-4 text-slate-300 mt-0.5 flex-shrink-0" />
                                <p className="text-[11px] text-slate-400">
                                    Demo Mode: Company intel generated heuristically. Actual hiring processes may vary.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Export Tools */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Download className="w-5 h-5 text-indigo-600" />
                        Export Tools
                    </CardTitle>
                    <CardDescription>Copy individual sections or download everything as a file</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-3">
                        <CopyButton text={formatPlanText(entry)} label="Copy 7-day plan" />
                        <CopyButton text={formatChecklistText(entry)} label="Copy round checklist" />
                        <CopyButton text={formatQuestionsText(entry)} label="Copy 10 questions" />
                        <button
                            onClick={handleDownloadTxt}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-all"
                        >
                            <Download className="w-3.5 h-3.5" />
                            Download as TXT
                        </button>
                    </div>
                </CardContent>
            </Card>

            {/* Round-wise Checklist */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ListChecks className="w-5 h-5 text-indigo-600" />
                        Round-wise Preparation Checklist
                    </CardTitle>
                    <CardDescription>Structured preparation for each interview round</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {entry.checklist.map((round, idx) => (
                            <div key={round.roundTitle} className="border border-slate-100 rounded-xl overflow-hidden">
                                <button
                                    onClick={() => toggleRound(round.roundTitle)}
                                    className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center text-sm font-bold">
                                            R{idx + 1}
                                        </div>
                                        <span className="font-semibold text-slate-800">{round.roundTitle}</span>
                                        <span className="text-xs text-slate-400">{round.items.length} items</span>
                                    </div>
                                    {openRounds[round.roundTitle] ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                                </button>
                                {openRounds[round.roundTitle] && (
                                    <div className="px-4 pb-4 space-y-2">
                                        {round.items.map((item, i) => (
                                            <div key={i} className="flex items-start gap-3 text-sm text-slate-600 py-1">
                                                <Circle className="w-4 h-4 text-slate-300 mt-0.5 flex-shrink-0" />
                                                {item}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* 7-Day Plan */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CalendarDays className="w-5 h-5 text-indigo-600" />
                        7-Day Preparation Plan
                    </CardTitle>
                    <CardDescription>A day-by-day study plan adapted to the detected skills</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {entry.plan7Days.map((day) => (
                            <div key={day.day} className="border border-slate-100 rounded-xl overflow-hidden">
                                <button
                                    onClick={() => toggleDay(day.day)}
                                    className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs font-bold">
                                            {day.day.replace('Day ', 'D')}
                                        </div>
                                        <div>
                                            <span className="font-semibold text-slate-800">{day.focus}</span>
                                        </div>
                                    </div>
                                    {openDays[day.day] ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                                </button>
                                {openDays[day.day] && (
                                    <div className="px-4 pb-4">
                                        <ul className="space-y-2">
                                            {day.tasks.map((task, i) => (
                                                <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                                                    <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                                                    {task}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Interview Questions */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <HelpCircle className="w-5 h-5 text-indigo-600" />
                        Likely Interview Questions
                    </CardTitle>
                    <CardDescription>10 questions based on the skills detected in the JD</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {entry.questions.map((q, i) => (
                            <div key={i} className="flex items-start gap-4 p-3 rounded-lg bg-slate-50 border border-slate-100">
                                <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                    {i + 1}
                                </div>
                                <p className="text-sm text-slate-700 leading-relaxed">{q}</p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Action Next Box */}
            {topWeakSkills.length > 0 && (
                <Card className="border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Zap className="w-5 h-5 text-indigo-600" />
                            Action Next
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                                    Top skills to focus on
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {topWeakSkills.map((s) => (
                                        <span key={s} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-amber-200">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                                    <CalendarDays className="w-4 h-4" />
                                </div>
                                <p className="text-sm font-medium text-slate-700">
                                    Start Day 1 plan now.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};
