
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import ResumeUpload from "./ResumeUpload";

export default function Dashboard() {
    const { session } = useAuth();

    const [showResume, setShowResume] = useState(false);

    async function handleLogout() {
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error("Logout failed:", error.message);
        }
    }

    if (showResume) {
        return (
            <div>
                <button
                    onClick={() => setShowResume(false)}
                    className="m-4 text-blue-400"
                >
                    ← Back to Dashboard
                </button>

                <ResumeUpload />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 p-8 text-white">
            <div className="mx-auto max-w-5xl">

                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold">
                        CareerLens AI
                    </h1>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-red-600 px-5 py-2 hover:bg-red-500"
                    >
                        Logout
                    </button>
                </div>

                <div className="mt-12 rounded-2xl border border-slate-800 bg-slate-900 p-8">
                    <p className="text-slate-400">
                        Welcome to your dashboard
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold">
                        Your career journey starts here.
                    </h2>

                    <p className="mt-4 text-slate-400">
                        Logged in as: {session?.user?.email}
                    </p>
                </div>

                <div className="mt-8 grid gap-5 md:grid-cols-3">

                    {["Resume Analysis", "Skill Gap Analysis", "Interview Preparation"].map((feature) => (
                        <div
                            key={feature}
                            onClick={() => {
                                if (feature === "Resume Analysis") {
                                    setShowResume(true);
                                }
                            }}
                            className={`rounded-xl border border-slate-800 bg-slate-900 p-6 ${
                                feature === "Resume Analysis"
                                    ? "cursor-pointer hover:border-blue-500 transition"
                                    : ""
                            }`}
                        >
                            <h3 className="font-semibold">{feature}</h3>

                            <p className="mt-2 text-sm text-slate-400">
                                {feature === "Resume Analysis"
                                    ? "Upload and analyze your resume"
                                    : "Coming soon"}
                            </p>
                        </div>
                    ))}

                </div>

            </div>
        </div>
    );
}
