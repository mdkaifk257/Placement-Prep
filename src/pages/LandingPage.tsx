import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, Video, BarChart3, ArrowRight } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, description }: { icon: any, title: string, description: string }) => (
    <div className="p-8 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6">
            <Icon size={24} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
        <p className="text-slate-600">{description}</p>
    </div>
);

export const LandingPage = () => {
    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="pt-32 pb-20 px-4">
                <div className="max-w-6xl mx-auto text-center">
                    <h1 className="text-6xl font-extrabold text-slate-900 mb-6 tracking-tight">
                        Ace Your <span className="text-primary">Placement</span>
                    </h1>
                    <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
                        Practice, assess, and prepare for your dream job with our comprehensive placement readiness platform.
                    </p>
                    <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:opacity-90 transition-all"
                    >
                        Get Started <ArrowRight size={20} />
                    </Link>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-20 bg-slate-50 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={Code2}
                            title="Practice Problems"
                            description="Master DSA and coding challenges with our curated collection."
                        />
                        <FeatureCard
                            icon={Video}
                            title="Mock Interviews"
                            description="Prepare for the real deal with simulated video interview sessions."
                        />
                        <FeatureCard
                            icon={BarChart3}
                            title="Track Progress"
                            description="Monitor your growth with detailed performance analytics."
                        />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-slate-100">
                <div className="max-w-6xl mx-auto px-4 text-center">
                    <p className="text-slate-500">
                        &copy; {new Date().getFullYear()} Placement Prep. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
};
