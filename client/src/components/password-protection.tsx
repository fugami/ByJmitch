import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PasswordProtectionProps {
  children: React.ReactNode;
  pageName: string;
}

export function PasswordProtection({ children, pageName }: PasswordProtectionProps) {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState("");

  // Check if already authenticated on component mount
  useEffect(() => {
    const authStatus = sessionStorage.getItem(`auth-${pageName}`);
    if (authStatus === "true") {
      setIsAuthenticated(true);
    }
  }, [pageName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "fugami") {
      setIsAuthenticated(true);
      sessionStorage.setItem(`auth-${pageName}`, "true");
      setError("");
    } else {
      setError("Incorrect password");
      setPassword("");
    }
  };

  if (isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-md w-full mx-auto p-6">
        <div className="bg-card border border-border rounded-lg p-8">
          <h1 className="text-2xl font-bold text-center mb-6 text-primary uppercase tracking-wider">
            {pageName} ACCESS
          </h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="password" className="text-sm font-bold text-primary uppercase tracking-wide">
                PASSWORD
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1 edgy-border"
                data-testid="input-password"
                autoFocus
              />
              {error && (
                <p className="text-sm text-destructive mt-1" data-testid="error-message">
                  {error}
                </p>
              )}
            </div>
            <Button
              type="submit"
              className="w-full font-bold uppercase tracking-widest edgy-border"
              data-testid="button-submit"
            >
              ACCESS
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}