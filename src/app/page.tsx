"use client";

import { useState, useEffect, useRef } from "react";

type DNSRecordType =
  | "A"
  | "AAAA"
  | "CNAME"
  | "MX"
  | "TXT"
  | "NS"
  | "SOA"
  | "SRV"
  | "PTR";

interface DNSResult {
  domain: string;
  recordType: DNSRecordType;
  records: unknown[];
  queryTime: number;
  timestamp: string;
}

interface DNSError {
  error: string;
  timestamp: string;
}

const RECORD_TYPES: { value: DNSRecordType; label: string; description: string }[] = [
  { value: "A", label: "A", description: "IPv4 Address" },
  { value: "AAAA", label: "AAAA", description: "IPv6 Address" },
  { value: "CNAME", label: "CNAME", description: "Canonical Name" },
  { value: "MX", label: "MX", description: "Mail Exchange" },
  { value: "TXT", label: "TXT", description: "Text Records" },
  { value: "NS", label: "NS", description: "Name Servers" },
  { value: "SOA", label: "SOA", description: "Start of Authority" },
  { value: "SRV", label: "SRV", description: "Service Records" },
  { value: "PTR", label: "PTR", description: "Pointer Records" },
];

export default function Home() {
  const [domain, setDomain] = useState("");
  const [recordType, setRecordType] = useState<DNSRecordType>("A");
  const [result, setResult] = useState<DNSResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<DNSResult[]>([]);
  const resultRef = useRef<HTMLDivElement>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/dns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: domain.trim(), recordType }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        setError(data.error || "Failed to perform DNS lookup");
        return;
      }

      setResult(data as DNSResult);
      setHistory((prev) => [data as DNSResult, ...prev.slice(0, 9)]);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatRecord = (record: unknown): string => {
    if (typeof record === "string") return record;
    if (typeof record === "object" && record !== null) {
      return JSON.stringify(record, null, 2);
    }
    return String(record);
  };

  // Auto-scroll to results when query completes
  useEffect(() => {
    if ((result || error) && resultRef.current) {
      // Small delay to ensure DOM is updated
      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  }, [result, error]);

  return (
    <main className="relative z-10 min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-3 h-3 rounded-full bg-cyber-red animate-pulse" />
            <div className="w-3 h-3 rounded-full bg-cyber-yellow animate-pulse" style={{ animationDelay: "0.2s" }} />
            <div className="w-3 h-3 rounded-full bg-cyber-accent animate-pulse" style={{ animationDelay: "0.4s" }} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-cyber-accent glow-text-green mb-2">
            DNS_LOOKUP
          </h1>
          <p className="text-cyber-muted font-mono text-sm">
            {"// Query DNS records for any domain"}
          </p>
        </header>

        {/* Main Form */}
        <div className="bg-cyber-surface border border-cyber-border rounded-lg p-6 mb-6 glow-green">
          <form onSubmit={handleLookup} className="space-y-4">
            {/* Domain Input */}
            <div>
              <label className="block text-cyber-accent text-sm mb-2 font-semibold">
                <span className="text-cyber-purple">$</span> DOMAIN
              </label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="example.com"
                className="w-full bg-cyber-bg border border-cyber-border rounded px-4 py-3 text-cyber-text placeholder-cyber-muted focus:border-cyber-accent focus:ring-1 focus:ring-cyber-accent transition-all font-mono"
              />
            </div>

            {/* Record Type Selection */}
            <div>
              <label className="block text-cyber-accent text-sm mb-2 font-semibold">
                <span className="text-cyber-purple">$</span> RECORD_TYPE
              </label>
              <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                {RECORD_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setRecordType(type.value)}
                    className={`px-3 py-2 rounded border text-sm font-semibold transition-all ${
                      recordType === type.value
                        ? "bg-cyber-accent text-cyber-bg border-cyber-accent glow-green"
                        : "bg-cyber-bg border-cyber-border text-cyber-muted hover:border-cyber-accent hover:text-cyber-accent"
                    }`}
                    title={type.description}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
              <p className="text-cyber-muted text-xs mt-2">
                Selected: {RECORD_TYPES.find((t) => t.value === recordType)?.description}
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !domain.trim()}
              className={`w-full py-4 rounded font-bold text-lg transition-all ${
                loading || !domain.trim()
                  ? "bg-cyber-border text-cyber-muted cursor-not-allowed"
                  : "bg-cyber-accent text-cyber-bg hover:bg-cyber-accent-dim pulse-glow"
              }`}
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  RESOLVING...
                </span>
              ) : (
                "EXECUTE QUERY"
              )}
            </button>
          </form>
        </div>

        {/* Error Display */}
        {error && (
          <div ref={resultRef} className="bg-cyber-surface border border-cyber-red rounded-lg p-4 mb-6 animate-slide-up">
            <div className="flex items-start gap-3">
              <span className="text-cyber-red text-xl">⚠</span>
              <div>
                <h3 className="text-cyber-red font-bold mb-1">ERROR</h3>
                <p className="text-cyber-text font-mono text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Result Display */}
        {result && (
          <div ref={resultRef} className="bg-cyber-surface border border-cyber-accent rounded-lg overflow-hidden mb-6 animate-slide-up glow-green">
            <div className="bg-cyber-bg border-b border-cyber-border px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-cyber-accent">●</span>
                <span className="text-cyber-text font-bold">QUERY RESULT</span>
              </div>
              <span className="text-cyber-muted text-sm">
                {result.queryTime}ms
              </span>
            </div>
            <div className="p-4 space-y-4">
              {/* Metadata */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-cyber-muted">Domain:</span>
                  <span className="text-cyber-blue ml-2">{result.domain}</span>
                </div>
                <div>
                  <span className="text-cyber-muted">Type:</span>
                  <span className="text-cyber-purple ml-2">{result.recordType}</span>
                </div>
              </div>

              {/* Records */}
              <div>
                <h4 className="text-cyber-accent text-sm font-bold mb-2">
                  RECORDS [{result.records.length}]
                </h4>
                <div className="bg-cyber-bg rounded border border-cyber-border p-3 max-h-64 overflow-y-auto">
                  {result.records.length > 0 ? (
                    <ul className="space-y-2">
                      {result.records.map((record, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-cyber-accent">→</span>
                          <pre className="text-cyber-text text-sm whitespace-pre-wrap break-all font-mono">
                            {formatRecord(record)}
                          </pre>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-cyber-muted text-sm">No records found</p>
                  )}
                </div>
              </div>

              {/* Timestamp */}
              <div className="text-xs text-cyber-muted border-t border-cyber-border pt-3">
                Timestamp: {new Date(result.timestamp).toLocaleString()}
              </div>
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="bg-cyber-surface border border-cyber-border rounded-lg overflow-hidden">
            <div className="bg-cyber-bg border-b border-cyber-border px-4 py-3">
              <h3 className="text-cyber-text font-bold flex items-center gap-2">
                <span className="text-cyber-purple">⟳</span>
                QUERY HISTORY
              </h3>
            </div>
            <div className="divide-y divide-cyber-border">
              {history.map((item, index) => (
                <div
                  key={`${item.timestamp}-${index}`}
                  className="px-4 py-3 hover:bg-cyber-bg transition-colors cursor-pointer"
                  onClick={() => {
                    setDomain(item.domain);
                    setRecordType(item.recordType);
                    setResult(item);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-cyber-purple font-bold text-sm">
                        {item.recordType}
                      </span>
                      <span className="text-cyber-text">{item.domain}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-cyber-accent">
                        {item.records.length} records
                      </span>
                      <span className="text-cyber-muted">
                        {item.queryTime}ms
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-8 text-center text-cyber-muted text-sm">
          <p>
            <span className="text-cyber-accent">{"<"}</span>
            DNS_LOOKUP_v1.0
            <span className="text-cyber-accent">{"/>"}</span>
          </p>
        </footer>
      </div>
    </main>
  );
}
