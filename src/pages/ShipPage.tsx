import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Rocket,
    ShieldCheck,
    Lock,
    ArrowLeft,
    CheckCircle2,
    Circle,
    Sparkles,
    PartyPopper,
    FileCheck
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';

const CHECKLIST_KEY = 'prp_test_checklist';
const SUBMISSION_KEY = 'prp_final_submission';
const TOTAL_TESTS = 10;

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

function isValidUrl(str: string): boolean {
    if (!str.trim()) return false;
    try {
        const url = new URL(str);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

function getAllLinksValid(): boolean {
    try {
        const raw = localStorage.getItem(SUBMISSION_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw) as Record<string, string>;
        return isValidUrl(parsed.lovable || '') && isValidUrl(parsed.github || '') && isValidUrl(parsed.deployed || '');
    } catch {
        return false;
    }
}

interface ShipCondition {
    label: string;
    done: boolean;
    action: string;
    route: string;
}

export const Ship = () => {
    const navigate = useNavigate();
    const [shipped, setShipped] = useState(false);
    const [conditions, setConditions] = useState<ShipCondition[]>([]);
    const [isUnlocked, setIsUnlocked] = useState(false);

    useEffect(() => {
        const testsPassed = getTestPassedCount() >= TOTAL_TESTS;
        const linksValid = getAllLinksValid();

        // Steps 1-6 always done if app loads; 7-8 depend on tests
        const allStepsDone = testsPassed;

        const conds: ShipCondition[] = [
            { label: 'All 8 steps completed', done: allStepsDone, action: 'Complete all development steps', route: '/prp/proof' },
            { label: 'All 10 checklist tests passed', done: testsPassed, action: 'Pass all quality gates', route: '/prp/07-test' },
            { label: 'All 3 artifact links provided', done: linksValid, action: 'Submit proof artifacts', route: '/prp/proof' },
        ];
        setConditions(conds);
        setIsUnlocked(conds.every(c => c.done));
    }, []);

    const handleShip = () => setShipped(true);

    // ─── Locked State ────────────────────────────────────────────────────────
    if (!isUnlocked) {
        return (
            <div className="max-w-2xl mx-auto space-y-8">
                <div>
                    <button onClick={() => navigate('/prp/07-test')} className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 transition-colors mb-2">
                        <ArrowLeft className="w-4 h-4" /> Back to Test Checklist
                    </button>
                    <h1 className="text-3xl font-bold text-slate-900">Ship</h1>
                    <p className="text-slate-500 mt-1">Complete all requirements before shipping.</p>
                </div>

                <Card className="border-amber-200 bg-amber-50/30">
                    <CardContent className="py-12">
                        <div className="text-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
                                <Lock className="w-10 h-10 text-amber-600" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Shipping Locked</h3>
                            <p className="text-sm text-slate-600 mb-6">
                                Meet all 3 conditions to unlock shipping.
                            </p>

                            <div className="max-w-sm mx-auto space-y-3 text-left mb-8">
                                {conditions.map((c) => (
                                    <div key={c.label} className="flex items-center gap-3">
                                        {c.done ? (
                                            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                                        ) : (
                                            <Circle className="w-5 h-5 text-slate-300 flex-shrink-0" />
                                        )}
                                        <span className={`text-sm ${c.done ? 'text-emerald-700 font-medium' : 'text-slate-600'}`}>{c.label}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-center gap-3">
                                <button
                                    onClick={() => navigate('/prp/07-test')}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-semibold shadow-sm"
                                >
                                    <ShieldCheck className="w-4 h-4" />
                                    Test Checklist
                                </button>
                                <button
                                    onClick={() => navigate('/prp/proof')}
                                    className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 bg-white text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium"
                                >
                                    <FileCheck className="w-4 h-4" />
                                    Proof Page
                                </button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // ─── Shipped State ───────────────────────────────────────────────────────
    if (shipped) {
        return (
            <div className="max-w-2xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Ship</h1>
                </div>

                <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-white">
                    <CardContent className="py-16">
                        <div className="text-center">
                            <div className="w-20 h-20 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-5 animate-bounce">
                                <PartyPopper className="w-10 h-10 text-emerald-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-800 mb-4">Shipped! 🚀</h3>
                            <blockquote className="text-base text-slate-700 leading-relaxed max-w-md mx-auto mb-8">
                                "You built a real product.<br />
                                Not a tutorial. Not a clone.<br />
                                A structured tool that solves a real problem.<br /><br />
                                <span className="text-emerald-700 font-semibold">This is your proof of work."</span>
                            </blockquote>
                            <div className="flex items-center justify-center gap-3">
                                <button
                                    onClick={() => navigate('/dashboard')}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-semibold shadow-sm"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    Go to Dashboard
                                </button>
                                <button
                                    onClick={() => navigate('/prp/proof')}
                                    className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 bg-white text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium"
                                >
                                    <FileCheck className="w-4 h-4" />
                                    View Proof
                                </button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // ─── Unlocked State ──────────────────────────────────────────────────────
    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div>
                <button onClick={() => navigate('/prp/07-test')} className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 transition-colors mb-2">
                    <ArrowLeft className="w-4 h-4" /> Back to Test Checklist
                </button>
                <h1 className="text-3xl font-bold text-slate-900">Ship</h1>
                <p className="text-slate-500 mt-1">All conditions met. You're ready to ship.</p>
            </div>

            <Card className="border-emerald-200 bg-emerald-50/30">
                <CardContent className="py-10">
                    <div className="text-center">
                        <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-1">All Conditions Met</h3>
                        <div className="max-w-xs mx-auto space-y-1.5 text-left my-4">
                            {conditions.map((c) => (
                                <div key={c.label} className="flex items-center gap-2 text-sm text-emerald-700">
                                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                                    {c.label}
                                </div>
                            ))}
                        </div>
                        <p className="text-sm text-slate-500 mb-8">The platform has been fully verified and is ready for deployment.</p>

                        <button
                            onClick={handleShip}
                            className="inline-flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all text-base font-bold shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <Rocket className="w-5 h-5" />
                            Ship It
                        </button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
