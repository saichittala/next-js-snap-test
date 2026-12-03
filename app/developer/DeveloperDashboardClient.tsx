"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  Ban,
  BookOpen,
  Check,
  Copy,
  Key,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import ApiDocsSection from "./ApiDocsSection";
import styles from "./developer.module.css";

type DashboardTab = "overview" | "keys" | "usage" | "docs" | "settings";

interface DevUser {
  id: string;
  email: string;
  name: string;
}

interface ApiKeyRow {
  id: string;
  projectId: string;
  projectName?: string;
  name: string;
  keyPrefix: string;
  keySuffix: string;
  status: "active" | "revoked";
  requestCount: number;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

interface OverviewData {
  project: {
    id: string;
    name: string;
    slug: string;
    rateLimitPerMin: number;
    monthlyQuota: number;
  } | null;
  summary: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    activeKeysCount: number;
    avgDurationMs: number;
    totalBytesSaved: number;
  };
  requestsOverTime: { day: string; total: number; success: number; failed: number }[];
  topEndpoints: { endpoint: string; count: number; successCount: number; avgDurationMs: number }[];
  recentUsage: {
    id: string;
    endpoint: string;
    method: string;
    statusCode: number;
    success: boolean;
    durationMs: number;
    inputBytes: number;
    outputBytes: number;
    inputFormat: string | null;
    outputFormat: string | null;
    errorMessage: string | null;
    createdAt: string;
    keyName: string;
  }[];
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "Never";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function DeveloperDashboardClient() {
  const [user, setUser] = useState<DevUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");

  // Auth form state
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard data
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Key creation
  const [newKeyName, setNewKeyName] = useState("");
  const [creatingKey, setCreatingKey] = useState(false);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  // Settings
  const [projectName, setProjectName] = useState("");
  const [rateLimitPerMin, setRateLimitPerMin] = useState(60);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const loadDashboardData = useCallback(async () => {
    setDataLoading(true);
    setActionError(null);
    try {
      const [keysRes, overviewRes] = await Promise.all([
        fetch("/api/developer/keys"),
        fetch("/api/developer/overview"),
      ]);
      if (keysRes.ok) {
        const kJson = (await keysRes.json()) as { keys: ApiKeyRow[] };
        setKeys(kJson.keys || []);
      }
      if (overviewRes.ok) {
        const oJson = (await overviewRes.json()) as OverviewData;
        setOverview(oJson);
        if (oJson.project) {
          setProjectName(oJson.project.name);
          setRateLimitPerMin(oJson.project.rateLimitPerMin);
        }
      }
    } catch {
      setActionError("Failed to load developer dashboard data.");
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/developer/auth");
        const data = (await res.json()) as { user: DevUser | null };
        setUser(data.user);
        if (data.user) {
          await loadDashboardData();
        }
      } catch {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, [loadDashboardData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/developer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: authMode,
          email,
          password,
          name: authMode === "register" ? name : undefined,
        }),
      });
      const json = (await res.json()) as { user?: DevUser; error?: string };
      if (!res.ok || !json.user) {
        setAuthError(json.error || "Authentication failed.");
        return;
      }
      setUser(json.user);
      await loadDashboardData();
    } catch {
      setAuthError("Network error during authentication.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/developer/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setUser(null);
    setKeys([]);
    setOverview(null);
    setRevealedKey(null);
  };

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    setCreatingKey(true);
    setActionError(null);
    try {
      const res = await fetch("/api/developer/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newKeyName.trim() }),
      });
      const json = (await res.json()) as {
        key?: ApiKeyRow & { rawKey: string };
        error?: string;
      };
      if (!res.ok || !json.key) {
        setActionError(json.error || "Failed to generate API key.");
        return;
      }
      setRevealedKey(json.key.rawKey);
      setNewKeyName("");
      await loadDashboardData();
    } catch {
      setActionError("Failed to generate API key.");
    } finally {
      setCreatingKey(false);
    }
  };

  const handleRevokeKey = async (id: string) => {
    setActionError(null);
    const res = await fetch("/api/developer/keys", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "revoke" }),
    });
    if (!res.ok) {
      setActionError("Failed to revoke API key.");
      return;
    }
    await loadDashboardData();
  };

  const handleDeleteKey = async (id: string) => {
    setActionError(null);
    const res = await fetch(`/api/developer/keys?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setActionError("Failed to delete API key.");
      return;
    }
    await loadDashboardData();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overview?.project) return;
    setSavingSettings(true);
    setSettingsSaved(false);
    setActionError(null);
    try {
      const res = await fetch("/api/developer/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: overview.project.id,
          name: projectName,
          rateLimitPerMin,
        }),
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        setActionError(json.error || "Failed to save settings.");
        return;
      }
      setSettingsSaved(true);
      await loadDashboardData();
    } finally {
      setSavingSettings(false);
    }
  };

  const copyRevealedKey = async () => {
    if (!revealedKey) return;
    await navigator.clipboard.writeText(revealedKey);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const tabs: { id: DashboardTab; label: string; desc: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", desc: "Metrics & traffic", icon: <LayoutDashboard size={17} /> },
    { id: "keys", label: "API Keys", desc: "Create & revoke", icon: <Key size={17} /> },
    { id: "usage", label: "API Usage", desc: "Request logs", icon: <Activity size={17} /> },
    { id: "docs", label: "API Documentation", desc: "Endpoints & SDKs", icon: <BookOpen size={17} /> },
    { id: "settings", label: "Settings", desc: "Limits & project", icon: <Settings size={17} /> },
  ];

  const maxChartTotal = Math.max(
    1,
    ...(overview?.requestsOverTime.map((d) => d.total) || [1])
  );

  return (
    <div className={styles.layout}>
      {/* Left Bento Sidebar */}
      <aside className={styles.sidebar} aria-label="Developer Console Navigation">
        <div className={styles.navTabs}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className={styles.tabIconWrap}>{tab.icon}</span>
              <span className={styles.tabMeta}>
                <span className={styles.tabTitle}>{tab.label}</span>
                <span className={styles.tabDesc}>{tab.desc}</span>
              </span>
            </button>
          ))}
        </div>

        {user && (
          <div className={styles.sidebarFooter}>
            <div className={styles.userPill}>
              <span className={styles.userAvatar}>
                {user.name.slice(0, 2).toUpperCase()}
              </span>
              <span className={styles.userEmail} title={user.email}>
                {user.email}
              </span>
            </div>
            <div className={styles.sidebarActions}>
              <button
                type="button"
                className={styles.ghostBtn}
                style={{ flex: 1 }}
                onClick={loadDashboardData}
                title="Refresh"
              >
                <RefreshCw size={13} /> Refresh
              </button>
              <button
                type="button"
                className={styles.ghostBtn}
                style={{ flex: 1 }}
                onClick={handleLogout}
              >
                <LogOut size={13} /> Sign Out
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Right Content Area */}
      <main className={styles.mainContent}>

      {actionError && (
        <div className={styles.errorAlert}>
          <AlertCircle size={16} />
          <span>{actionError}</span>
        </div>
      )}

      {/* Docs tab is always accessible even before signing in */}
      {activeTab === "docs" ? (
        <ApiDocsSection />
      ) : authLoading ? (
        <div className={styles.card}>
          <p className={styles.mutedText}>Loading developer console...</p>
        </div>
      ) : !user ? (
        <form className={styles.authCard} onSubmit={handleAuthSubmit}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShieldCheck size={22} className="text-brand" />
            <h2 className={styles.sectionTitle}>
              {authMode === "login" ? "Developer Sign In" : "Create Developer Account"}
            </h2>
          </div>
          <p className={styles.mutedText}>
            Generate API keys, monitor usage, and integrate SnapIMG image processing into your apps.
          </p>

          {authError && (
            <div className={styles.errorAlert}>
              <AlertCircle size={15} />
              <span>{authError}</span>
            </div>
          )}

          {authMode === "register" && (
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="dev-name">
                Name
              </label>
              <input
                id="dev-name"
                className={styles.input}
                type="text"
                placeholder="Your name or team"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="dev-email">
              Email
            </label>
            <input
              id="dev-email"
              className={styles.input}
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="dev-password">
              Password
            </label>
            <input
              id="dev-password"
              className={styles.input}
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <button type="submit" className={styles.primaryBtn} disabled={authSubmitting}>
            {authSubmitting
              ? "Please wait..."
              : authMode === "login"
                ? "Sign In to Console"
                : "Create Developer Account"}
          </button>

          <button
            type="button"
            className={styles.ghostBtn}
            style={{ justifyContent: "center" }}
            onClick={() => {
              setAuthMode(authMode === "login" ? "register" : "login");
              setAuthError(null);
            }}
          >
            {authMode === "login"
              ? "Need an account? Create one free"
              : "Already have an account? Sign in"}
          </button>
        </form>
      ) : (
        <>
          {/* 1. OVERVIEW TAB */}
          {activeTab === "overview" && (
            <>
              <div className={styles.kpiGrid}>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Total API Requests</span>
                  <span className={styles.kpiValue}>
                    {overview?.summary.totalRequests ?? 0}
                  </span>
                  <span className={styles.kpiSub}>
                    Avg latency: {overview?.summary.avgDurationMs ?? 0} ms
                  </span>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Successful Requests</span>
                  <span className={styles.kpiValue}>
                    {overview?.summary.successfulRequests ?? 0}
                  </span>
                  <span className={styles.kpiSub}>
                    {overview?.summary.totalRequests
                      ? `${Math.round(
                          (overview.summary.successfulRequests /
                            overview.summary.totalRequests) *
                            100
                        )}% success rate`
                      : "No requests yet"}
                  </span>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Failed Requests</span>
                  <span className={styles.kpiValue}>
                    {overview?.summary.failedRequests ?? 0}
                  </span>
                  <span className={styles.kpiSub}>
                    Saved {formatBytes(overview?.summary.totalBytesSaved ?? 0)}
                  </span>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Active API Keys</span>
                  <span className={styles.kpiValue}>
                    {overview?.summary.activeKeysCount ?? 0}
                  </span>
                  <span className={styles.kpiSub}>
                    Limit: {overview?.project?.rateLimitPerMin ?? 60} req/min
                  </span>
                </div>
              </div>

              <div className={styles.twoColGrid}>
                <div className={styles.card}>
                  <h3 className={styles.subTitle}>Requests Over Time (Last 14 Days)</h3>
                  {!overview?.requestsOverTime.length ? (
                    <p className={styles.mutedText}>
                      No API traffic recorded yet. Generate an API key and send your first request.
                    </p>
                  ) : (
                    <div className={styles.chartBars}>
                      {overview.requestsOverTime.map((d) => {
                        const pct = Math.max(6, Math.round((d.total / maxChartTotal) * 100));
                        return (
                          <div key={d.day} className={styles.chartCol} title={`${d.day}: ${d.total} requests`}>
                            <div className={styles.chartBar} style={{ height: `${pct}%` }} />
                            <span className={styles.chartDay}>{d.day.slice(5)}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className={styles.card}>
                  <h3 className={styles.subTitle}>Most Frequently Used Endpoints</h3>
                  {!overview?.topEndpoints.length ? (
                    <p className={styles.mutedText}>No endpoint activity recorded yet.</p>
                  ) : (
                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>Endpoint</th>
                            <th>Requests</th>
                            <th>Avg Latency</th>
                          </tr>
                        </thead>
                        <tbody>
                          {overview.topEndpoints.map((ep) => (
                            <tr key={ep.endpoint}>
                              <td><code>{ep.endpoint}</code></td>
                              <td>{ep.count}</td>
                              <td>{ep.avgDurationMs} ms</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* 2. API KEYS TAB */}
          {activeTab === "keys" && (
            <div className={styles.card}>
              <h2 className={styles.sectionTitle}>API Keys</h2>
              <p className={styles.mutedText}>
                Keys are cryptographically generated with a <code>snap_live_</code> prefix and stored as SHA-256 hashes.
              </p>

              <form className={styles.formRow} onSubmit={handleCreateKey}>
                <input
                  className={styles.input}
                  type="text"
                  placeholder="Key name (e.g. Product A Production)"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  maxLength={80}
                  required
                />
                <button type="submit" className={styles.primaryBtn} disabled={creatingKey}>
                  <Plus size={16} />
                  {creatingKey ? "Generating..." : "Generate API Key"}
                </button>
              </form>

              {revealedKey && (
                <div className={styles.revealBanner}>
                  <strong style={{ fontSize: 13 }}>
                    Copy your new API key now — for security, it will never be shown again:
                  </strong>
                  <div className={styles.revealRow}>
                    <code className={styles.secretCode}>{revealedKey}</code>
                    <button type="button" className={styles.primaryBtn} onClick={copyRevealedKey}>
                      {copiedSecret ? <Check size={15} /> : <Copy size={15} />}
                      {copiedSecret ? "Copied!" : "Copy Key"}
                    </button>
                  </div>
                </div>
              )}

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Key</th>
                      <th>Status</th>
                      <th>Requests</th>
                      <th>Created</th>
                      <th>Last Used</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {keys.length === 0 ? (
                      <tr>
                        <td colSpan={7} className={styles.mutedText}>
                          {dataLoading ? "Loading keys..." : "No API keys created yet."}
                        </td>
                      </tr>
                    ) : (
                      keys.map((k) => (
                        <tr key={k.id}>
                          <td><strong>{k.name}</strong></td>
                          <td><code>{k.keyPrefix}••••{k.keySuffix}</code></td>
                          <td>
                            <span
                              className={
                                k.status === "active" ? styles.badgeActive : styles.badgeRevoked
                              }
                            >
                              {k.status}
                            </span>
                          </td>
                          <td>{k.requestCount}</td>
                          <td>{formatDate(k.createdAt)}</td>
                          <td>{formatDate(k.lastUsedAt)}</td>
                          <td>
                            <div style={{ display: "flex", gap: 8 }}>
                              {k.status === "active" && (
                                <button
                                  type="button"
                                  className={styles.ghostBtn}
                                  onClick={() => handleRevokeKey(k.id)}
                                >
                                  <Ban size={13} /> Revoke
                                </button>
                              )}
                              <button
                                type="button"
                                className={styles.dangerBtn}
                                onClick={() => handleDeleteKey(k.id)}
                              >
                                <Trash2 size={13} /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. API USAGE TAB */}
          {activeTab === "usage" && (
            <div className={styles.card}>
              <h2 className={styles.sectionTitle}>Recent API Requests</h2>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Endpoint</th>
                      <th>Key</th>
                      <th>Status</th>
                      <th>Duration</th>
                      <th>Size (In → Out)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!overview?.recentUsage.length ? (
                      <tr>
                        <td colSpan={6} className={styles.mutedText}>
                          No API requests logged yet.
                        </td>
                      </tr>
                    ) : (
                      overview.recentUsage.map((u) => (
                        <tr key={u.id}>
                          <td>{formatDate(u.createdAt)}</td>
                          <td><code>{u.endpoint}</code></td>
                          <td>{u.keyName}</td>
                          <td>
                            <span
                              className={u.success ? styles.badgeActive : styles.badgeRevoked}
                            >
                              {u.statusCode}
                            </span>
                          </td>
                          <td>{u.durationMs} ms</td>
                          <td>
                            {formatBytes(u.inputBytes)} → {formatBytes(u.outputBytes)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. SETTINGS TAB */}
          {activeTab === "settings" && (
            <form className={styles.card} onSubmit={handleSaveSettings}>
              <h2 className={styles.sectionTitle}>Project Settings</h2>
              <div className={styles.twoColGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="proj-name">
                    Project Name
                  </label>
                  <input
                    id="proj-name"
                    className={styles.input}
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    required
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="proj-rate">
                    Rate Limit (Requests / Minute, 10–300)
                  </label>
                  <input
                    id="proj-rate"
                    className={styles.input}
                    type="number"
                    min={10}
                    max={300}
                    value={rateLimitPerMin}
                    onChange={(e) => setRateLimitPerMin(Number(e.target.value))}
                    required
                  />
                </div>
              </div>
              <p className={styles.mutedText}>
                Monthly Free-Tier Quota: {overview?.project?.monthlyQuota?.toLocaleString() ?? "10,000"} requests/month. Max upload size: 4 MB per request (Vercel Serverless limit).
              </p>
              <div className={styles.formRow}>
                <button type="submit" className={styles.primaryBtn} disabled={savingSettings}>
                  {savingSettings ? "Saving..." : "Save Settings"}
                </button>
                {settingsSaved && (
                  <span style={{ color: "#059669", fontSize: 13, fontWeight: 600 }}>
                    Settings saved!
                  </span>
                )}
              </div>
            </form>
          )}
        </>
      )}
      </main>
    </div>
  );
}
