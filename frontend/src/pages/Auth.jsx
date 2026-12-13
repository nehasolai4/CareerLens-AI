
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password
                });

                if (error) {
                    console.log("SUPABASE LOGIN ERROR:", error);
                    throw error;
                }

                setMessage("Login successful!");
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: fullName
                        }
                    }
                });

                if (error) {
                    console.log("SIGNUP ERROR DETAILS:", {
                        message: error.message,
                        status: error.status,
                        code: error.code,
                        name: error.name
                    });

                    throw error;
                }

                setMessage("Account created successfully!");
            }
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">

                <h1 className="text-3xl font-bold text-white text-center">
                    CareerLens AI
                </h1>

                <p className="mt-2 text-center text-slate-400">
                    Your AI-powered career companion
                </p>

                <div className="mt-8 flex rounded-lg bg-slate-800 p-1">
                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(true);
                            setMessage("");
                        }}
                        className={`flex-1 rounded-md py-2 text-sm font-medium ${
                            isLogin
                                ? "bg-indigo-600 text-white"
                                : "text-slate-400"
                        }`}
                    >
                        Login
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(false);
                            setMessage("");
                        }}
                        className={`flex-1 rounded-md py-2 text-sm font-medium ${
                            !isLogin
                                ? "bg-indigo-600 text-white"
                                : "text-slate-400"
                        }`}
                    >
                        Sign Up
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">

                    {!isLogin && (
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                        />
                    )}

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                    >
                        {loading
                            ? "Please wait..."
                            : isLogin
                                ? "Login"
                                : "Create Account"}
                    </button>
                </form>

                {message && (
                    <p className="mt-4 text-center text-sm text-indigo-300">
                        {message}
                    </p>
                )}

                <p className="mt-6 text-center text-xs text-slate-500">
                    Build your skills. Track your growth. Land your dream role.
                </p>
            </div>
        </div>
    );
}
