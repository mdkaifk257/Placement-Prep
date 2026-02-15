import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    CheckSquare,
    Square,
    AlertTriangle,
    CheckCircle2,
    RotateCcw,
    Rocket,
    ChevronDown,
    ChevronUp,
    Shield,
    Info
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';

// ─── Test Items ──────────────────────────────────────────────────────────────

interface TestItem {
    id: string;
    label: string;
    hint: string;
}

const TEST_ITEMS: TestItem[] = [
    {
        id: 'jd-required',
        label: 'JD required validation works',
        hint: 'Go to Analyze JD → click "Analyze & Generate Plan" with an empty textarea → should show "Please paste a job description to analyze."',
    },
    {
        id: 'short-jd-warning',
        label: 'Short JD warning shows for <200 chars',
        hint: 'Type fewer than 200 characters in the JD textarea → an amber warning should appear: "This JD is too short to analyze deeply."',
    },
    {
        id: 'skills-grouping',
        label: 'Skills extraction groups correctly',
        hint: 'Paste a real JD with React, Python, AWS, etc. → Results page should show skills grouped under Core CS, Languages, Web, Cloud, etc.',
    },
    {
        id: 'round-mapping',
        label: 'Round mapping changes based on company + skills',
        hint: 'Analyze a JD for "Google" vs a startup name → the Expected Round Flow should show different round structures.',
    },
    {
        id: 'score-deterministic',
        label: 'Score calculation is deterministic',
        hint: 'Analyze the same JD twice → both should produce the same base score. Toggle the same skills → same final score.',
    },
    {
        id: 'skill-toggle-live',
        label: 'Skill toggles update score live',
        hint: 'On the Results page, click any skill pill → score circle should update immediately without page reload.',
    },
    {
        id: 'persist-refresh',
        label: 'Changes persist after refresh',
        hint: 'Toggle some skills → refresh the page → navigate back to Results → your toggled skills and updated score should still be there.',
    },
    {
        id: 'history-save-load',
        label: 'History saves and loads correctly',
        hint: 'Analyze 2+ different JDs → go to History page → both entries should appear with correct company, role, and score.',
    },
    {
        id: 'export-buttons',
        label: 'Export buttons copy the correct content',
        hint: 'On Results page, click "Copy 7-day plan" → paste into a text editor → should contain the full plan text. Repeat for checklist and questions.',
    },
    {
        id: 'no-console-errors',
        label: 'No console errors on core pages',
        hint: 'Open DevTools (F12) → Console tab → navigate through Dashboard, Analyze, Results, History → no red errors should appear.',
    },
];

const STORAGE_KEY = 'prp_test_checklist';

// ─── Component ───────────────────────────────────────────────────────────────

export const TestChecklist = () => {
    const navigate = useNavigate();
    const [checked, setChecked] = useState<Record<string, boolean>>({});
    const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});

    // Load from localStorage
    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) setChecked(JSON.parse(raw));
        } catch {
            // ignore corrupt data
        }
    }, []);

    // Persist to localStorage
    const persist = (next: Record<string, boolean>) => {
        setChecked(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    };

    const toggle = (id: string) => {
        persist({ ...checked, [id]: !checked[id] });
    };

    const toggleHint = (id: string) => {
        setExpandedHints((p) => ({ ...p, [id]: !p[id] }));
    };

    const passedCount = TEST_ITEMS.filter((t) => checked[t.id]).length;
    const allPassed = passedCount === TEST_ITEMS.length;

    const handleReset = () => {
        persist({});
        setExpandedHints({});
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Test Checklist</h1>
                <p className="text-slate-500 mt-1">Verify every feature before shipping. All 10 tests must pass.</p>
            </div>

            {/* Summary Card */}
            <Card className={allPassed ? 'border-emerald-200 bg-emerald-50/30' : ''}>
                <CardContent className="py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold ${allPassed
                                ? 'bg-emerald-100 text-emerald-700'
                                : passedCount >= 7
                                    ? 'bg-indigo-100 text-indigo-700'
                                    : 'bg-amber-100 text-amber-700'
                                }`}>
                                {passedCount}/{TEST_ITEMS.length}
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-800">
                                    Tests Passed: {passedCount} / {TEST_ITEMS.length}
                                </h3>
                                {allPassed ? (
                                    <p className="text-sm text-emerald-600 font-medium flex items-center gap-1.5 mt-0.5">
                                        <CheckCircle2 className="w-4 h-4" />
                                        All tests passed! Ready to ship.
                                    </p>
                                ) : (
                                    <p className="text-sm text-amber-600 font-medium flex items-center gap-1.5 mt-0.5">
                                        <AlertTriangle className="w-4 h-4" />
                                        Fix issues before shipping.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleReset}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-red-200 hover:text-red-600 transition-all"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Reset checklist
                            </button>
                            <button
                                onClick={() => navigate('/prp/08-ship')}
                                disabled={!allPassed}
                                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${allPassed
                                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    }`}
                            >
                                <Rocket className="w-4 h-4" />
                                Ship
                            </button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Test Items */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-indigo-600" />
                        Quality Gates
                    </CardTitle>
                    <CardDescription>Click each item to mark it as tested. Expand for instructions.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-1">
                        {TEST_ITEMS.map((item, idx) => {
                            const isChecked = !!checked[item.id];
                            const isExpanded = !!expandedHints[item.id];

                            return (
                                <div
                                    key={item.id}
                                    className={`rounded-xl border transition-all ${isChecked
                                        ? 'border-emerald-200 bg-emerald-50/40'
                                        : 'border-slate-100 bg-white hover:border-slate-200'
                                        }`}
                                >
                                    <div className="flex items-center gap-3 p-4">
                                        {/* Checkbox */}
                                        <button
                                            onClick={() => toggle(item.id)}
                                            className="flex-shrink-0 transition-transform hover:scale-110"
                                        >
                                            {isChecked ? (
                                                <CheckSquare className="w-5 h-5 text-emerald-600" />
                                            ) : (
                                                <Square className="w-5 h-5 text-slate-300" />
                                            )}
                                        </button>

                                        {/* Number badge */}
                                        <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0 ${isChecked
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-slate-100 text-slate-500'
                                            }`}>
                                            {idx + 1}
                                        </span>

                                        {/* Label */}
                                        <span className={`flex-1 text-sm font-medium ${isChecked ? 'text-emerald-700 line-through opacity-75' : 'text-slate-700'}`}>
                                            {item.label}
                                        </span>

                                        {/* Hint toggle */}
                                        <button
                                            onClick={() => toggleHint(item.id)}
                                            className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                                        >
                                            <Info className="w-3.5 h-3.5" />
                                            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                        </button>
                                    </div>

                                    {/* Hint panel */}
                                    {isExpanded && (
                                        <div className="px-4 pb-4 pl-[4.5rem]">
                                            <div className="px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-100">
                                                <p className="text-xs text-slate-500 leading-relaxed">
                                                    <span className="font-semibold text-slate-600">How to test: </span>
                                                    {item.hint}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* Bottom info */}
            <div className="flex items-start gap-2.5 px-4 py-3 rounded-lg bg-slate-50 border border-slate-100">
                <Info className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-slate-500 leading-relaxed">
                    Checklist state is saved in localStorage and persists across sessions. Use "Reset checklist" to start fresh.
                </p>
            </div>
        </div>
    );
};
