"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorAlert } from "@/components/error-alert";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sendJson } from "@/lib/api-client";
import { DEMO_USERS } from "@/lib/demo-users";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const result = await sendJson("POST", "/api/login", { email, password });
    if (result.ok) {
      router.push("/campaigns");
      router.refresh();
      return;
    }
    setError(result.issues[0]?.message ?? result.message);
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <ErrorAlert message={error} />}
        <FormField id="email" label="Email">
          <Input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </FormField>
        <FormField id="password" label="Password">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </FormField>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </Button>
      </form>

      <div className="space-y-2 border-t pt-4">
        <p className="text-sm font-medium">Demo logins</p>
        {DEMO_USERS.map((user) => (
          <div
            key={user.email}
            className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm"
          >
            <div className="min-w-0">
              <p className="font-medium">
                {user.role === "marketing" ? "Marketing" : "Admissions advisor"}
              </p>
              <p className="break-all text-muted-foreground">
                {user.email} / {user.password}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setEmail(user.email);
                setPassword(user.password);
              }}
            >
              Fill in
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
