"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, supabase } from "@colekt/shared";
import { Button } from "@colekt/ui";
import { Chrome, Apple } from "lucide-react";

export default function LoginPage() {
  const { user, signInWithOAuth } = useAuth();
  const router = useRouter();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (user) {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const handleEmailAuth = async (type: "login" | "signup") => {
    setErrorMsg("");
    setSuccessMsg("");
    
    if (!email || !password) {
      setErrorMsg("Please fill in all fields.");
      return;
    }

    setIsLoading(true);
    let err;

    if (type === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      err = error;
    } else {
      const { error, data } = await supabase.auth.signUp({ email, password });
      err = error;
      if (!error && data.user) {
        setSuccessMsg("Check your email for the confirmation link!");
      }
    }

    if (err) setErrorMsg(err.message);
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-background items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-8 shadow-xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-display font-bold text-primary mb-2 tracking-tight">Colekt</h1>
          <p className="text-text-secondary">The Home for Collectors</p>
        </div>

        <div className="space-y-4">
          <Button 
            variant="secondary" 
            className="w-full flex items-center justify-center gap-3 bg-white text-black hover:bg-gray-100"
            onClick={() => signInWithOAuth("google")}
          >
            <Chrome className="w-5 h-5 text-red-500" />
            Continue with Google
          </Button>

          <Button 
            variant="secondary" 
            className="w-full flex items-center justify-center gap-3 bg-black text-white hover:bg-gray-800 border-none"
            onClick={() => signInWithOAuth("apple")}
          >
            <Apple className="w-5 h-5" />
            Continue with Apple
          </Button>

          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-border"></div>
            <span className="px-4 text-sm text-text-tertiary">or use email</span>
            <div className="flex-1 border-t border-border"></div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm mb-4">
              {errorMsg}
            </div>
          )}
          
          {successMsg && (
            <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-500 text-sm mb-4">
              {successMsg}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-12 bg-background border border-border rounded-xl px-4 text-text-primary focus:outline-none focus:border-primary transition-colors"
                placeholder="collector@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 bg-background border border-border rounded-xl px-4 text-text-primary focus:outline-none focus:border-primary transition-colors"
                placeholder="••••••••"
              />
            </div>

            <div className="flex gap-4 mt-8">
              <Button 
                variant="default" 
                className="flex-1 h-12"
                onClick={() => handleEmailAuth("login")}
                disabled={isLoading}
              >
                {isLoading ? "Loading..." : "Sign In"}
              </Button>
              <Button 
                variant="outline" 
                className="flex-1 h-12"
                onClick={() => handleEmailAuth("signup")}
                disabled={isLoading}
              >
                Create Account
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
