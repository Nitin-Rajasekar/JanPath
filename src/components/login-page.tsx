"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRole } from "@/lib/role-context";
import { Shield, Eye, EyeOff, ArrowRight, User, Building2, Crown, Landmark } from "lucide-react";
import { JanPathLogo } from "@/components/janpath-logo";
import { AshokaChakra } from "@/components/gov-emblem";

interface DemoAccount {
  userId: string;
  email: string;
  password: string;
  name: string;
  role: string;
  roleLabel: string;
  department: string;
  route: string;
  color: string;
  icon: typeof User;
  avatar: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    userId: "u-cm", email: "cm@delhi.gov.in", password: "janpath2026",
    name: "CM Office", role: "cm", roleLabel: "CM Office",
    department: "Chief Minister's Office", route: "/",
    color: "#e87a1e", icon: Crown, avatar: "CM",
  },
  {
    userId: "u-admin-elec", email: "sanjay@bses.in", password: "janpath2026",
    name: "Sanjay Bhatt", role: "dept_admin", roleLabel: "Department Admin",
    department: "Electricity (BSES/Tata Power)", route: "/admin",
    color: "#3b82f6", icon: Building2, avatar: "SB",
  },
  {
    userId: "u-off-elec-1", email: "vikram@gov.in", password: "janpath2026",
    name: "Vikram Singh", role: "officer", roleLabel: "Field Officer",
    department: "Electricity (BSES/Tata Power)", route: "/officer",
    color: "#10b981", icon: Shield, avatar: "VS",
  },
  {
    userId: "u-citizen-1", email: "priya@example.com", password: "janpath2026",
    name: "Priya Sharma", role: "citizen", roleLabel: "Citizen",
    department: "Northwest Delhi", route: "/citizen",
    color: "#64748b", icon: User, avatar: "PS",
  },
];

export function LoginPage() {
  const { loginAs } = useRole();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [stats, setStats] = useState({ clusters: "—", citizens: "—", departments: "8" });

  useEffect(() => {
    fetch("/api/dashboard").then((r) => r.json()).then((d) => {
      if (d.pulse) {
        setStats({
          clusters: String(d.pulse.activeClusters),
          citizens: d.pulse.citizensImpacted.toLocaleString(),
          departments: String(d.departmentHealth?.length || 8),
        });
      }
    }).catch(() => {});
  }, []);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const account = DEMO_ACCOUNTS.find(
      (a) => a.email === email.toLowerCase().trim() && a.password === password
    );

    if (!account) {
      setError("Invalid credentials. Use one of the demo accounts below.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      loginAs(account.userId);
      router.push(account.route);
    }, 400);
  };

  const handleQuickLogin = (account: DemoAccount) => {
    setLoading(true);
    setEmail(account.email);
    setPassword(account.password);
    setTimeout(() => {
      loginAs(account.userId);
      router.push(account.route);
    }, 300);
  };

  return (
    <div className="flex min-h-screen bg-gov-bg">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-[45%] flex-col justify-between border-r border-gov-navy bg-gradient-to-br from-gov-navy to-gov-navy-light p-12">
        <div>
          <div className="mb-12 flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5">
            <AshokaChakra className="h-7 w-7 text-gov-saffron" />
            <div>
              <p className="text-xs font-semibold text-white">Government of NCT of Delhi</p>
              <p className="text-[11px] text-white/60">दिल्ली सरकार — Chief Minister&apos;s Office</p>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-16">
            <div className="flex items-center justify-center">
              <JanPathLogo className="h-11 w-11" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">JanPath</h1>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gov-saffron">
                Governance Intelligence
              </p>
            </div>
          </div>

          <div className="max-w-md">
            <h2 className="text-3xl font-bold leading-tight tracking-tight text-white mb-4">
              What should we<br />fix next?
            </h2>
            <p className="text-base leading-relaxed text-slate-400">
              JanPath converts thousands of citizen grievances into ranked actions
              ordered by citizen impact. The CM sees what to fix — not what&apos;s broken.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-4">
            {[
              { value: stats.clusters, label: "Active Clusters" },
              { value: stats.citizens, label: "Citizens Impacted" },
              { value: stats.departments, label: "Departments" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg border border-white/[0.04] bg-white/[0.02] px-3 py-3">
                <p className="text-xl font-bold text-white">{stat.value}</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-[11px] text-slate-600">
          Delhi 2.0 India Innovate 2026 · Team Hamaraneta
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile branding */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex items-center justify-center">
              <JanPathLogo className="h-10 w-10" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-gov-text">JanPath</h1>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gov-saffron">Governance Intelligence</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-semibold tracking-tight text-gov-text">Sign in</h2>
            <p className="mt-1 text-sm text-gov-text-muted">Enter your credentials to access the dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="mb-8">
            <div className="mb-4">
              <label className="mb-1.5 block text-xs font-medium text-gov-text-secondary">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                placeholder="Enter your email"
                className="w-full rounded-lg border border-gov-border bg-white px-4 py-2.5 text-sm text-gov-text placeholder:text-gray-400 transition-colors focus:border-gov-navy/40 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="mb-4">
              <label className="mb-1.5 block text-xs font-medium text-gov-text-secondary">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-gov-border bg-white px-4 py-2.5 pr-10 text-sm text-gov-text placeholder:text-gray-400 transition-colors focus:border-gov-navy/40 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gov-text"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gov-navy px-4 py-2.5 text-sm font-medium text-white transition-all hover:bg-gov-navy-light disabled:opacity-50"
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gov-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-gov-bg px-3 text-[10px] font-semibold uppercase tracking-widest text-gov-text-muted">
                Demo Accounts
              </span>
            </div>
          </div>

          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((account) => {
              const Icon = account.icon;
              return (
                <button
                  key={account.userId}
                  onClick={() => handleQuickLogin(account)}
                  disabled={loading}
                  className="group flex w-full items-center gap-3 rounded-xl border border-gov-border bg-gov-card shadow-sm p-3 text-left transition-all hover:border-gray-300 hover:bg-gray-50 disabled:opacity-50"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${account.color}15` }}
                  >
                    <Icon className="h-4.5 w-4.5" style={{ color: account.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="text-sm font-medium text-gov-text">{account.name}</span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider"
                        style={{ backgroundColor: `${account.color}15`, color: account.color }}
                      >
                        {account.roleLabel}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-gov-text-muted truncate">
                      <span className="font-mono">{account.email}</span>
                      <span className="hidden sm:inline"> · {account.department}</span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-gov-text-secondary" />
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-center text-[11px] text-gov-text-muted">
            All demo accounts use password: <span className="font-mono text-gov-text-secondary">janpath2026</span>
          </p>
        </div>
      </div>
    </div>
  );
}
