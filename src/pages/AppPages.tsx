import React from 'react';
import {
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    ResponsiveContainer
} from 'recharts';
import {
    Target,
    Calendar,
    ChevronRight,
    Trophy,
    Clock,
    GraduationCap,
    BookOpen
} from 'lucide-react';
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent
} from '../components/ui/Card';

const radarData = [
    { subject: 'DSA', A: 75, fullMark: 100 },
    { subject: 'System Design', A: 60, fullMark: 100 },
    { subject: 'Communication', A: 80, fullMark: 100 },
    { subject: 'Resume', A: 85, fullMark: 100 },
    { subject: 'Aptitude', A: 70, fullMark: 100 },
];

const OverallReadiness = ({ score }: { score: number }) => {
    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    return (
        <div className="flex flex-col items-center justify-center p-4">
            <div className="relative inline-flex items-center justify-center">
                <svg className="w-48 h-48 -rotate-90 transform">
                    <circle
                        className="text-slate-100"
                        strokeWidth="12"
                        stroke="currentColor"
                        fill="transparent"
                        r={radius}
                        cx="96"
                        cy="96"
                    />
                    <circle
                        className="text-indigo-600 transition-all duration-1000 ease-out"
                        style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
                        strokeWidth="12"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r={radius}
                        cx="96"
                        cy="96"
                    />
                </svg>
                <div className="absolute flex flex-col items-center">
                    <span className="text-4xl font-bold text-slate-800">{score}</span>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">/ 100</span>
                </div>
            </div>
            <div className="mt-4 text-center">
                <h4 className="text-sm font-medium text-slate-600">Readiness Score</h4>
                <p className="text-xs text-slate-400 mt-1">You're doing better than 78% of peers</p>
            </div>
        </div>
    );
};

export const Dashboard = () => {
    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                    <p className="text-slate-500 mt-1">Track your placement journey and performance.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm text-sm font-medium">
                        <Trophy className="w-4 h-4" />
                        View Rankings
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Target className="w-5 h-5 text-indigo-600" />
                            Overall Readiness
                        </CardTitle>
                        <CardDescription>Your current placement eligibility status</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 flex items-center justify-center min-h-[300px]">
                        <OverallReadiness score={72} />
                    </CardContent>
                </Card>

                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <GraduationCap className="w-5 h-5 text-indigo-600" />
                            Skill Breakdown
                        </CardTitle>
                        <CardDescription>Performance across key domains</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                <PolarGrid stroke="#e2e8f0" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                                <Radar
                                    name="Score"
                                    dataKey="A"
                                    stroke="#4f46e5"
                                    fill="#4f46e5"
                                    fillOpacity={0.6}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-indigo-600" />
                            Continue Practice
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h4 className="font-semibold text-slate-800">Dynamic Programming</h4>
                                    <p className="text-xs text-slate-500 mt-0.5">Focus: Optimization Problems</p>
                                </div>
                                <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded">In Progress</span>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-xs mb-1.5">
                                        <span className="font-medium text-slate-600">Progress</span>
                                        <span className="text-slate-400">3/10 completed</span>
                                    </div>
                                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-600 rounded-full w-[30%]" />
                                    </div>
                                </div>

                                <button className="w-full flex items-center justify-center gap-2 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-semibold">
                                    Continue Learning
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clock className="w-5 h-5 text-indigo-600" />
                            Weekly Goals
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-sm font-medium text-slate-600">Problems Solved</span>
                                    <span className="text-lg font-bold text-slate-900">12<span className="text-sm text-slate-400 font-normal"> / 20</span></span>
                                </div>
                                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 rounded-full w-[60%]" />
                                </div>
                            </div>

                            <div className="flex justify-between items-center">
                                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => {
                                    const isActive = idx < 3;
                                    return (
                                        <div key={idx} className="flex flex-col items-center gap-2">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${isActive
                                                ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500 ring-offset-2'
                                                : 'bg-slate-100 text-slate-400'
                                                }`}>
                                                {day}
                                            </div>
                                            <span className="text-[10px] font-medium text-slate-400">{isActive ? '✓' : ''}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-indigo-600" />
                            Upcoming Assessments
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                                { title: 'DSA Mock Test', time: 'Tomorrow, 10:00 AM', type: 'Hard' },
                                { title: 'System Design Review', time: 'Wed, 2:00 PM', type: 'Medium' },
                                { title: 'HR Interview Prep', time: 'Friday, 11:00 AM', type: 'Soft Skills' },
                            ].map((item, i) => (
                                <div key={i} className="group p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-indigo-100 hover:shadow-md transition-all">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-indigo-400">{item.type}</span>
                                        <button className="text-slate-300 group-hover:text-indigo-600">
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <h4 className="font-semibold text-slate-800 mb-1">{item.title}</h4>
                                    <p className="text-xs text-slate-500 font-medium">{item.time}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export const Profile = () => (
    <div className="p-8">
        <h1 className="text-2xl font-bold text-slate-800">Profile Page</h1>
        <p className="text-slate-500">Manage your account and personal preferences.</p>
    </div>
);
