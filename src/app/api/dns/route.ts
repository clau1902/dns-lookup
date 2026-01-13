import { NextRequest, NextResponse } from "next/server";
import dns from "node:dns/promises";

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
  domain: string;
  recordType: DNSRecordType;
  error: string;
  timestamp: string;
}

const VALID_RECORD_TYPES: DNSRecordType[] = [
  "A",
  "AAAA",
  "CNAME",
  "MX",
  "TXT",
  "NS",
  "SOA",
  "SRV",
  "PTR",
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { domain, recordType } = body;

    if (!domain || typeof domain !== "string") {
      return NextResponse.json(
        { error: "Domain is required" },
        { status: 400 }
      );
    }

    if (!recordType || !VALID_RECORD_TYPES.includes(recordType)) {
      return NextResponse.json(
        { error: `Invalid record type. Valid types: ${VALID_RECORD_TYPES.join(", ")}` },
        { status: 400 }
      );
    }

    const startTime = performance.now();
    const timestamp = new Date().toISOString();

    let records: unknown[] = [];

    switch (recordType) {
      case "A":
        const ipv4 = await dns.resolve4(domain);
        records = ipv4;
        break;

      case "AAAA":
        const ipv6 = await dns.resolve6(domain);
        records = ipv6;
        break;

      case "CNAME":
        const cname = await dns.resolveCname(domain);
        records = cname;
        break;

      case "MX":
        const mx = await dns.resolveMx(domain);
        records = mx.map((r) => `${r.priority} ${r.exchange}`);
        break;

      case "TXT":
        const txt = await dns.resolveTxt(domain);
        records = txt.map((r) => r.join(""));
        break;

      case "NS":
        const ns = await dns.resolveNs(domain);
        records = ns;
        break;

      case "SOA":
        const soa = await dns.resolveSoa(domain);
        records = [soa];
        break;

      case "SRV":
        const srv = await dns.resolveSrv(domain);
        records = srv.map(
          (r) => `${r.priority} ${r.weight} ${r.port} ${r.name}`
        );
        break;

      case "PTR":
        const ptr = await dns.resolvePtr(domain);
        records = ptr;
        break;
    }

    const queryTime = Math.round(performance.now() - startTime);

    const result: DNSResult = {
      domain,
      recordType,
      records,
      queryTime,
      timestamp,
    };

    return NextResponse.json(result);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";

    const errorResponse: DNSError = {
      domain: "",
      recordType: "A",
      error: errorMessage,
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

