import React, { useState } from "react";
import { User, UserRole } from "../types";

interface LoginPageProps {
  onLogin: (user: User) => void;
  users: User[];
  onSignup: (name: string, password?: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, users, onSignup }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [loginMode, setLoginMode] = useState<"staff" | "admin">("staff");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      if (loginMode === "admin") {
        // ADMIN LOGIN - Hardcoded credentials
        if (!username.trim()) throw new Error("Please enter username");
        if (!password.trim()) throw new Error("Please enter password");

        if (username === "admin" && password === "admin123") {
          onLogin({
            id: Date.now(),
            fullName: "Admin User",
            role: UserRole.ADMIN,
            password: "",
            isApproved: true,
            createdAt: new Date().toISOString(),
          });

          setSuccess("Admin login successful!");
          setUsername("");
          setPassword("");
        } else {
          throw new Error("Invalid admin credentials");
        }
      } else {
        // STAFF PORTAL - Username + Password
        if (!username.trim()) throw new Error("Please enter username");
        if (password.length < 6) throw new Error("Password must be at least 6 characters");

        if (isLoginView) {
          // STAFF LOGIN
          const staffUser = users.find(
            (u) => u.fullName === username.trim() && u.password === password
          );

          if (staffUser) {
            onLogin({
              id: staffUser.id,
              fullName: staffUser.fullName,
              role: staffUser.role,
              password: "",
              isApproved: staffUser.isApproved,
              createdAt: staffUser.createdAt,
            });

            setSuccess("Staff login successful!");
            setUsername("");
            setPassword("");
          } else {
            throw new Error("Invalid username or password");
          }
        } else {
          // STAFF SIGNUP
          const userExists = users.find((u) => u.fullName === username.trim());
          if (userExists) throw new Error("Username already taken");

          onSignup(username.trim(), password);

          onLogin({
            id: Date.now(),
            fullName: username.trim(),
            role: UserRole.DEVELOPER,
            password: password,
            isApproved: false,
            createdAt: new Date().toISOString(),
          });

          setSuccess("Account created! Awaiting admin approval...");
          setUsername("");
          setPassword("");
          setTimeout(() => setIsLoginView(true), 2000);
        }
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const isAdmin = loginMode === "admin" && isLoginView;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 relative overflow-hidden">
      <div
        className={`absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full blur-3xl transition-colors ${
          isAdmin ? "bg-amber-100/30" : "bg-indigo-100/50"
        }`}
      />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-100/50 blur-3xl" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className={`inline-flex w-16 h-16 rounded-2xl items-center justify-center text-white shadow-2xl transition-all duration-500 mb-6 rotate-3 ${isAdmin ? 'bg-slate-900 shadow-slate-200' : 'bg-indigo-600 shadow-indigo-200'}`}>
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-3xl font-black text-slate-900">Bug Tracking System</h1>
        </div>

        {isLoginView && (
          <div className="flex bg-slate-200/50 rounded-xl mb-6 p-1">
            <button
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                loginMode === "admin" ? "bg-slate-900 text-amber-400" : "text-slate-600 hover:text-slate-900"
              }`}
              onClick={() => {
                setLoginMode("admin");
                setError("");
                setUsername("");
                setPassword("");
              }}
            >
              Admin
            </button>
            <button
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                loginMode === "staff" ? "bg-white text-indigo-600" : "text-slate-600 hover:text-slate-900"
              }`}
              onClick={() => {
                setLoginMode("staff");
                setError("");
                setUsername("");
                setPassword("");
              }}
            >
              Staff
            </button>
          </div>
        )}

        <div className="bg-white rounded-3xl p-8 shadow-2xl border border-slate-200">
          <h2 className="text-xl font-bold mb-6">
            {loginMode === "admin" 
              ? "Admin Portal" 
              : isLoginView 
              ? "Sign In" 
              : "Sign Up"}
          </h2>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">
                {loginMode === "admin" ? "Username" : "Username"}
              </label>
              <input
                type="text"
                placeholder={loginMode === "admin" ? "admin" : "Enter username"}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                required
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm font-medium">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm font-medium">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-lg font-bold text-white transition ${
                isAdmin
                  ? "bg-slate-900 hover:bg-black disabled:opacity-70"
                  : "bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70"
              }`}
            >
              {isLoading 
                ? "Processing..." 
                : loginMode === "admin"
                ? "Admin Login"
                : isLoginView
                ? "Sign In"
                : "Sign Up"}
            </button>
          </form>

          <div className="text-center mt-6 space-y-2">
            {loginMode === "staff" && (
              <button
                className="text-xs font-bold text-slate-500 hover:text-indigo-600 block w-full"
                onClick={() => {
                  setIsLoginView(!isLoginView);
                  setError("");
                  setSuccess("");
                  setUsername("");
                  setPassword("");
                }}
              >
                {isLoginView ? "Don't have an account? Sign Up" : "Already have an account? Log In"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
