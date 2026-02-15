import React, { useState, useEffect } from 'react';
import {
    CheckCircle2,
    Circle,
    Link as LinkIcon,
    Copy,
    Check,
    AlertTriangle,
    Award,
    ExternalLink,
    Sparkles,
    FileCheck
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';

// ─── Constants ───────────────────────────────────────────────────────────────

const SUBMISSION_KEY = 'prp_final_submission';
const CHECKLIST_KEY = 'prp_test_checklist';
const TOTAL_TESTS = 10;

interface ArtifactLinks {
    lovable: string;
    github: string;
    deployed: string;
}

// ─── 8 Development Steps ─────────────────────────────────────────────────────

interface DevStep {
    id: string;
    label: string;
    checkFn: () => boolean;
}

function hasLocalStorageKey(key: string): boolean {
    try {
        return !!localStorage.getItem(key);
    } catch {
        return false;
    }
}

function getTestPassedCount(): number {
    try {
        const raw = localStorage.getItem(CHECKLIST_KEY);
        if (!raw) return 0;
        const parsed = JSON.parse(raw) as Record<string, boolean>;
        return Object.values(parsed).filter(Boolean).length;
    } catch {
        return 0;
    }
}

const DEV_STEPS: DevStep[] = [
    {
        id: 'setup',
        label: 'Project Setup (Vite + React + Router)',
        checkFn: () => true, // If this page loads, setup is done
    },
    {
        id: 'landing',
        label: 'Landing Page',
        checkFn: () => true, // Static page, always present
    },
    {
        id: 'dashboard',
        label: 'Dashboard Shell',
        checkFn: () => true, // Static page, always present
    },
    {
        id: 'analyzer',
        label: 'JD Analysis Engine',
        checkFn: () => true, // Module exists if app compiles
    },
    {
        id: 'results',
        label: 'Results Page (Score + Skills + Plan)',
        checkFn: () => true, // Page exists
    },
    {
        id: 'history',
        label: 'History & Persistence',
        checkFn: () => hasLocalStorageKey('placement_history') || hasLocalStorageKey('placement_latest'),
    },
    {
        id: 'test-checklist',
        label: 'Test Checklist (10 quality gates)',
        checkFn: () => getTestPassedCount() >= TOTAL_TESTS,
    },
    {
        id: 'ship',
        label: 'Ship Lock System',
        checkFn: () => getTestPassedCount() >= TOTAL_TESTS,
    },
];

// ─── URL Validation ──────────────────────────────────────────────────────────

function isValidUrl(str: string): boolean {
    if (!str.trim()) return false;
    try {
        const url = new URL(str);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Proof = () => {
    const [links, setLinks] = useState<ArtifactLinks>({ lovable: '', github: '', deployed: '' });
    const [copied, setCopied] = useState(false);
    const [stepsCompleted, setStepsCompleted] = useState(0);

    // Load saved links
    useEffect(() => {
        try {
            const raw = localStorage.getItem(SUBMISSION_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                setLinks({
                    lovable: parsed.lovable || '',
                    github: parsed.github || '',
                    deployed: parsed.deployed || '',
                });
            }
        } catch { /* ignore */ }
    }, []);

    // Check step completion
    useEffect(() => {
        setStepsCompleted(DEV_STEPS.filter((s) => s.checkFn()).length);
    }, []);

    // Persist links
    const updateLink = (key: keyof ArtifactLinks, value: string) => {
        const next = { ...links, [key]: value };
        setLinks(next);
        localStorage.setItem(SUBMISSION_KEY, JSON.stringify(next));
    };

    // Validation
    const lovableValid = isValidUrl(links.lovable);
    const githubValid = isValidUrl(links.github);
    const deployedValid = isValidUrl(links.deployed);
    const allLinksValid = lovableValid && githubValid && deployedValid;
    const allStepsDone = stepsCompleted === DEV_STEPS.length;
    const allTestsPassed = getTestPassedCount() >= TOTAL_TESTS;

    const isShipped = allStepsDone && allTestsPassed && allLinksValid;

    // Copy export
    const handleCopy = async () => {
        const text = `------------------------------------------
Placement Readiness Platform — Final Submission

Lovable Project: ${links.lovable}
GitHub Repository: ${links.github}
Live Deployment: ${links.deployed}

Core Capabilities:
- JD skill extraction (deterministic)
- Round mapping engine
- 7-day prep plan
- Interactive readiness scoring
- History persistence
------------------------------------------`;

        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    // Input row helper
    const LinkInput = ({ label, field, value, isValid }: { label: string; field: keyof ArtifactLinks; value: string; isValid: boolean }) => (
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                <LinkIcon className="w-4 h-4 inline mr-1.5 text-slate-400" />
                {label} <span className="text-red-400">*</span>
            </label>
            <div className="relative">
                <input
                    type="url"
                    value={value}
                    onChange={(e) => updateLink(field, e.target.value)}
                    placeholder="https://..."
                    className={`w-full px-4 py-2.5 pr-10 rounded-lg border text-sm bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all ${value && !isValid
                            ? 'border-red-300 focus:ring-red-400'
                            : isValid
                                ? 'border-emerald-300 focus:ring-emerald-400'
                                : 'border-slate-200 focus:ring-indigo-500'
                        }`}
                />
                {value && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        {isValid ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                            <AlertTriangle className="w-4 h-4 text-red-400" />
                        )}
                    </div>
                )}
            </div>
            {value && !isValid && (
                <p className="text-xs text-red-500 mt-1">Please enter a valid URL starting with https://</p>
            )}
        </div>
    );

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Proof & Submission</h1>
                <p className="text-slate-500 mt-1">Review progress, submit artifacts, and ship.</p>
            </div>

            {/* Status Badge */}
            <div className={`flex items-center gap-3 px-5 py-4 rounded-xl border ${isShipped
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-amber-50 border-amber-200'
                }`}>
                {isShipped ? (
                    <Award className="w-6 h-6 text-emerald-600" />
                ) : (
                    <AlertTriangle className="w-6 h-6 text-amber-600" />
                )}
                <div>
                    <span className={`text-sm font-bold ${isShipped ? 'text-emerald-700' : 'text-amber-700'}`}>
                        Project Status: {isShipped ? 'Shipped ✅' : 'In Progress'}
                    </span>
                    {!isShipped && (
                        <p className="text-xs text-amber-600 mt-0.5">
                            {!allStepsDone && 'Complete all 8 steps. '}
                            {!allTestsPassed && 'Pass all 10 tests. '}
                            {!allLinksValid && 'Provide all 3 artifact links.'}
                        </p>
                    )}
                </div>
            </div>

            {/* Shipped Completion Message */}
            {isShipped && (
                <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-white">
                    <CardContent className="py-10">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
                                <Sparkles className="w-8 h-8 text-emerald-600" />
                            </div>
                            <blockquote className="text-lg font-semibold text-slate-800 leading-relaxed max-w-md mx-auto">
                                "You built a real product.<br />
                                Not a tutorial. Not a clone.<br />
                                A structured tool that solves a real problem.<br /><br />
                                <span className="text-emerald-700">This is your proof of work."</span>
                            </blockquote>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* A) Step Completion Overview */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileCheck className="w-5 h-5 text-indigo-600" />
                        Step Completion Overview
                    </CardTitle>
                    <CardDescription>
                        {stepsCompleted} of {DEV_STEPS.length} development steps completed
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {DEV_STEPS.map((step, idx) => {
                            const done = step.checkFn();
                            return (
                                <div
                                    key={step.id}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${done
                                            ? 'border-emerald-200 bg-emerald-50/40'
                                            : 'border-slate-100 bg-white'
                                        }`}
                                >
                                    {done ? (
                                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                                    ) : (
                                        <Circle className="w-5 h-5 text-slate-300 flex-shrink-0" />
                                    )}
                                    <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0 ${done ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                                        }`}>
                                        {idx + 1}
                                    </span>
                                    <span className={`text-sm font-medium ${done ? 'text-emerald-700' : 'text-slate-600'}`}>
                                        {step.label}
                                    </span>
                                    <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${done
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-slate-100 text-slate-500'
                                        }`}>
                                        {done ? 'Completed' : 'Pending'}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* B) Artifact Inputs */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ExternalLink className="w-5 h-5 text-indigo-600" />
                        Artifact Links
                    </CardTitle>
                    <CardDescription>All 3 links required for "Shipped" status.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-5">
                        <LinkInput label="Lovable Project Link" field="lovable" value={links.lovable} isValid={lovableValid} />
                        <LinkInput label="GitHub Repository Link" field="github" value={links.github} isValid={githubValid} />
                        <LinkInput label="Deployed URL" field="deployed" value={links.deployed} isValid={deployedValid} />
                    </div>
                </CardContent>
            </Card>

            {/* C) Final Submission Export */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Copy className="w-5 h-5 text-indigo-600" />
                        Final Submission
                    </CardTitle>
                    <CardDescription>Copy the formatted submission text to clipboard.</CardDescription>
                </CardHeader>
                <CardContent>
                    {/* Preview */}
                    <div className="bg-slate-50 rounded-lg border border-slate-100 p-4 mb-4 font-mono text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                        {`------------------------------------------
Placement Readiness Platform — Final Submission

Lovable Project: ${links.lovable || '(not provided)'}
GitHub Repository: ${links.github || '(not provided)'}
Live Deployment: ${links.deployed || '(not provided)'}

Core Capabilities:
- JD skill extraction (deterministic)
- Round mapping engine
- 7-day prep plan
- Interactive readiness scoring
- History persistence
------------------------------------------`}
                    </div>

                    <button
                        onClick={handleCopy}
                        disabled={!allLinksValid}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${allLinksValid
                                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }`}
                    >
                        {copied ? (
                            <>
                                <Check className="w-4 h-4 text-emerald-300" />
                                Copied!
                            </>
                        ) : (
                            <>
                                <Copy className="w-4 h-4" />
                                Copy Final Submission
                            </>
                        )}
                    </button>
                    {!allLinksValid && (
                        <p className="text-xs text-amber-600 mt-2">Provide all 3 valid URLs to enable the copy button.</p>
                    )}
                </CardContent>
            </Card>

            {/* Shipped Conditions Summary */}
            <Card className="border-slate-100">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-indigo-600" />
                        Ship Requirements
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {[
                            { label: 'All 8 steps completed', done: allStepsDone },
                            { label: 'All 10 checklist tests passed', done: allTestsPassed },
                            { label: 'All 3 artifact links provided', done: allLinksValid },
                        ].map((req) => (
                            <div key={req.label} className="flex items-center gap-3 text-sm">
                                {req.done ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                ) : (
                                    <Circle className="w-4 h-4 text-slate-300" />
                                )}
                                <span className={req.done ? 'text-emerald-700 font-medium' : 'text-slate-600'}>
                                    {req.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
