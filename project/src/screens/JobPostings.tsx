import React, { useState } from "react";
import { T } from "../theme";
import { useBreakpoint } from "../hooks";
import { Card, SectionTitle, Table, Mono, Badge, Input } from "../components/ui";

interface JobPostingsProps {
  postings: any[];
  setPostings: React.Dispatch<React.SetStateAction<any[]>>;
}

export default function JobPostings({ postings, setPostings }: JobPostingsProps) {
  const bp = useBreakpoint();
  const isMobile = bp === "mobile";
  const [search, setSearch] = useState("");

  const filtered = postings.filter(
    (p) =>
      p.role?.toLowerCase().includes(search.toLowerCase()) ||
      p.channel?.toLowerCase().includes(search.toLowerCase()),
  );

  const shareJob = (job: any) => {
    const link = `https://careers.school.com/job/${job.id}`;
    navigator.clipboard.writeText(link).catch(() => {});
    alert(`Job link copied!\n\n${link}`);
  };

  const toggleStatus = (id: any, currentStatus: string) => {
    const newStatus = currentStatus === "Published" ? "Unpublished" : "Published";
    const label = currentStatus === "Published" ? "Unpublish" : "Publish";
    const role = postings.find((p) => p.id === id)?.role;
    if (window.confirm(`${label} "${role}"?`)) {
      setPostings((prev) => prev.map((item) => item.id === id ? { ...item, status: newStatus } : item));
    }
  };

  const stats = [
    { label: "Published", value: postings.filter((p) => p.status === "Published").length, color: T.green },
    { label: "Unpublished", value: postings.filter((p) => p.status !== "Published").length, color: T.amber },
    { label: "Total Apps", value: postings.reduce((s, p) => s + (p.apps || 0), 0), color: T.blue },
  ];

  return (
    <div>
      <SectionTitle title="Job Postings" sub="Manage and publish approved jobs to your career portal" />

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr 1fr" : "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
        {stats.map((s) => (
          <Card key={s.label} style={{ padding: isMobile ? 14 : 18 }}>
            <div style={{ fontSize: isMobile ? 22 : 26, fontWeight: 900, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: T.ink, marginTop: 4 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      <Card>
        <div style={{ padding: "16px", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <Input
            placeholder="Search role or channel..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: isMobile ? "100%" : 280 }}
          />
          <Badge label="Career Portal Active" variant="green" />
        </div>

        <Table
          cols={["Job ID", "Role", "Channel", "Posted", "Expiry", "Applications", "Status", "Actions"]}
          rows={filtered.map((p) => [
            <Mono v={p.id} />,
            <div>
              <div style={{ fontWeight: 800, color: T.ink }}>{p.role}</div>
            </div>,
            <Badge label={p.channel || "External"} variant={p.channel === "Internal" ? "blue" : "teal"} />,
            <span style={{ fontSize: 12, color: T.inkMid }}>{p.posted}</span>,
            <span style={{ fontSize: 12, color: T.inkMid }}>{p.expiry}</span>,
            <span style={{ fontWeight: 700, color: T.ink }}>{p.apps ?? 0}</span>,
            <span
              style={{
                borderRadius: 999, padding: "4px 10px", fontSize: 11, fontWeight: 700, display: "inline-block",
                ...(p.status === "Published"
                  ? { background: T.greenLight, color: T.green, border: `1px solid ${T.green}` }
                  : { background: T.amberLight, color: T.amber, border: `1px solid ${T.amber}` }),
              }}
            >
              {p.status || "Unpublished"}
            </span>,
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {p.status === "Published" && (
                <button
                  onClick={() => shareJob(p)}
                  style={{ border: "none", background: T.blueLight, color: T.blue, borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontWeight: 700, fontSize: 12 }}
                >
                  Share
                </button>
              )}
              <button
                onClick={() => toggleStatus(p.id, p.status)}
                style={{
                  border: "none",
                  background: p.status === "Published" ? "#FEE2E2" : T.greenLight,
                  color: p.status === "Published" ? "#DC2626" : T.green,
                  borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontWeight: 700, fontSize: 12,
                }}
              >
                {p.status === "Published" ? "Unpublish" : "Publish"}
              </button>
            </div>,
          ])}
        />
      </Card>
    </div>
  );
}
