import React, { useState, useRef } from "react";
import { T, statusVariant } from "../theme";
import { useBreakpoint } from "../hooks";
import { Card, SectionTitle, Table, Mono, Badge, Input, Btn, Modal, ModalHeader, Select, FormField } from "../components/ui";

const STATUS_OPTIONS = [
  { value: "Applied", label: "Applied" },
  { value: "Shortlisted", label: "Shortlisted" },
  { value: "Rejected", label: "Rejected" },
];

type Tab = "job" | "general";

export default function Applications({
  jobApplications,
  setJobApplications,
  generalApplications,
  setGeneralApplications,
  jobPostings = [],
  jobRequests = [],
}: {
  jobApplications: any[];
  setJobApplications: React.Dispatch<React.SetStateAction<any[]>>;
  generalApplications: any[];
  setGeneralApplications: React.Dispatch<React.SetStateAction<any[]>>;
  jobPostings?: any[];
  jobRequests?: any[];
}) {
  const bp = useBreakpoint();
  const isMobile = bp === "mobile";

  const [tab, setTab] = useState<Tab>("job");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [statusModalApp, setStatusModalApp] = useState<any>(null);
  const [newStatus, setNewStatus] = useState("");
  const [selectedPostingId, setSelectedPostingId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  // lastTapRef is no longer needed for double-tap (using native onDoubleClick),
  // kept as empty ref so no other code breaks.
  const lastTapTimeRef = useRef<Record<string, number>>({});

  const statuses = ["All", "Applied", "Shortlisted", "Rejected"];
  const isJob = tab === "job";

  // Enrich job postings with request details + per-tab app counts
  const enrichedPostings = jobPostings.map((p) => {
    const jr = jobRequests.find((r: any) => r.role === p.role);
    const jobAppCount = jobApplications.filter((a) => a.jobPostingId === p.id).length;
    const genAppCount = generalApplications.filter((a) => a.preferredRole === p.role).length;
    return {
      ...p,
      exp: jr?.exp || "—",
      type: jr?.type || "Full-time",
      qual: jr?.qual || "—",
      sal: jr?.sal || "—",
      jobAppCount,
      genAppCount,
    };
  });

  // The selected posting's role name drives both tabs
  const selectedRole = enrichedPostings.find((p) => p.id === selectedPostingId)?.role ?? null;

  const baseJobData = selectedPostingId
    ? jobApplications.filter((a) => a.jobPostingId === selectedPostingId)
    : jobApplications;

  const baseGenData = selectedRole
    ? generalApplications.filter((a) => a.preferredRole === selectedRole)
    : generalApplications;

  const data = isJob ? baseJobData : baseGenData;
  const setData = isJob ? setJobApplications : setGeneralApplications;

  const filtered = data
    .filter((a) => filter === "All" || a.status === filter)
    .filter(
      (a) =>
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        (a.role || a.preferredRole || "").toLowerCase().includes(search.toLowerCase()) ||
        a.email.toLowerCase().includes(search.toLowerCase()),
    );

  const counts = statuses.slice(1).reduce((acc, s) => {
    acc[s] = data.filter((a) => a.status === s).length;
    return acc;
  }, {} as Record<string, number>);

  const jobCount = jobApplications.length;
  const genCount = generalApplications.length;

  const updateStatus = (app: any, status: string) => {
    setData((prev: any[]) => prev.map((a) => (a.id === app.id ? { ...a, status } : a)));
    if (selectedApp?.id === app.id) setSelectedApp((prev: any) => ({ ...prev, status }));
    setStatusModalApp(null);
  };

  const scrollCarousel = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });
    }
  };

  const selectPosting = (id: string | null) => {
    setSelectedPostingId((prev) => (prev === id ? null : id));
    setFilter("All");
    setSearch("");
  };

  const avatar = (name: string, size = 32, fontSize = 12) => (
    <div
      style={{
        width: size, height: size, borderRadius: "50%",
        background: isJob ? T.blueLight : T.tealLight,
        color: isJob ? T.blue : T.tealDark,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize, fontWeight: 700, flexShrink: 0,
      }}
    >
      {name.split(" ").map((n: string) => n[0]).join("")}
    </div>
  );

  const actionBtnStyle = (variant: "view" | "status") => ({
    border: "none",
    background: variant === "view" ? (isJob ? T.blueLight : T.tealLight) : T.amberLight,
    color: variant === "view" ? (isJob ? T.blue : T.tealDark) : T.amber,
    borderRadius: 8,
    padding: isMobile ? "5px 8px" : "6px 12px",
    cursor: "pointer",
    fontWeight: 700 as const,
    fontSize: isMobile ? 11 : 12,
  });

  const accentColor = isJob ? T.blue : T.tealDark;
  const accentLight = isJob ? T.blueLight : T.tealLight;
  const accentPale = isJob ? T.bluePale : T.tealLight;

  return (
    <div>
      <SectionTitle title="Applications" sub="Track every candidate from application to final decision" />

      {/* Unified carousel — always visible, filters both tabs */}
      {enrichedPostings.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: T.inkMid }}>
              {selectedPostingId ? (
                <span>
                  Filtering by <span style={{ color: accentColor }}>{selectedRole}</span>
                  <button
                    onClick={() => selectPosting(null)}
                    style={{ marginLeft: 8, fontSize: 11, color: T.inkFaint, background: "none", border: `1px solid ${T.border}`, borderRadius: 6, padding: "2px 8px", cursor: "pointer" }}
                  >
                    Clear ×
                  </button>
                </span>
              ) : (
                <span style={{ color: T.inkFaint }}>Select a job to filter applications</span>
              )}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => scrollCarousel("left")}
                style={{ background: T.surface, border: `1.5px solid ${T.border}`, borderRadius: 8, width: 32, height: 32, cursor: "pointer", fontSize: 16, color: T.inkMid, display: "flex", alignItems: "center", justifyContent: "center" }}
              >‹</button>
              <button
                onClick={() => scrollCarousel("right")}
                style={{ background: T.surface, border: `1.5px solid ${T.border}`, borderRadius: 8, width: 32, height: 32, cursor: "pointer", fontSize: 16, color: T.inkMid, display: "flex", alignItems: "center", justifyContent: "center" }}
              >›</button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="carousel-scroll"
            style={{
              display: "flex", gap: 14, overflowX: "auto", scrollSnapType: "x mandatory",
              paddingBottom: 8, WebkitOverflowScrolling: "touch",
            }}
          >
            {/* All tile */}
            <div
              onClick={() => selectPosting(null)}
              style={{
                flexShrink: 0, width: 200, scrollSnapAlign: "start",
                border: `2px solid ${!selectedPostingId ? accentColor : T.border}`,
                borderRadius: 14, padding: "16px 18px", cursor: "pointer",
                background: !selectedPostingId ? accentPale : T.surface,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                gap: 8, transition: "all 0.15s", minHeight: 160,
              }}
            >
              <div style={{ fontSize: 28, opacity: 0.5 }}>◈</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: !selectedPostingId ? accentColor : T.ink, textAlign: "center" }}>All Jobs</div>
              <div style={{ fontSize: 11, color: T.inkFaint, textAlign: "center" }}>
                {isJob ? jobApplications.length : generalApplications.length} total
              </div>
              {!selectedPostingId && (
                <div style={{ background: accentColor, color: "#fff", borderRadius: 99, padding: "2px 10px", fontSize: 10, fontWeight: 700 }}>Selected</div>
              )}
            </div>

            {enrichedPostings.map((p) => {
              const isSelected = selectedPostingId === p.id;
              const quals = p.qual ? p.qual.split("+").map((q: string) => q.trim()).filter(Boolean) : [];
              const displayCount = isJob ? p.jobAppCount : p.genAppCount;
              return (
                <div
                  key={p.id}
                  onClick={() => selectPosting(p.id)}
                  style={{
                    flexShrink: 0, width: isMobile ? 260 : 300, scrollSnapAlign: "start",
                    border: `2px solid ${isSelected ? accentColor : T.border}`,
                    borderRadius: 14, overflow: "hidden", cursor: "pointer",
                    background: isSelected ? accentPale : T.surface,
                    transition: "all 0.18s",
                    boxShadow: isSelected ? `0 4px 20px ${accentColor}22` : "0 1px 4px rgba(0,0,0,0.05)",
                  }}
                >
                  {/* Card header */}
                  <div style={{
                    padding: "14px 16px 10px",
                    borderBottom: `1px solid ${isSelected ? `${accentColor}22` : T.border}`,
                    background: isSelected ? `${accentColor}0d` : T.canvas,
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 4 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: T.ink, lineHeight: 1.3, flex: 1 }}>{p.role}</div>
                      <span style={{
                        flexShrink: 0, fontSize: 10, fontWeight: 700, borderRadius: 99, padding: "3px 9px",
                        background: p.type === "Full-time" ? T.blueLight : T.tealLight,
                        color: p.type === "Full-time" ? T.blue : T.tealDark,
                        whiteSpace: "nowrap",
                      }}>
                        {p.type}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: T.inkFaint }}>
                      {p.channel === "Internal" ? "Internal Portal" : "Career Portal"}
                    </div>
                  </div>

                  {/* Chips */}
                  <div style={{ padding: "10px 16px", display: "flex", gap: 6, flexWrap: "wrap", borderBottom: `1px solid ${isSelected ? `${accentColor}18` : T.border}` }}>
                    {p.exp && p.exp !== "—" && (
                      <span style={{ fontSize: 11, color: T.inkMid, background: "#F1F5F9", borderRadius: 6, padding: "3px 8px", fontWeight: 600 }}>
                        ⏱ {p.exp}
                      </span>
                    )}
                    <span style={{
                      fontSize: 11, borderRadius: 6, padding: "3px 8px", fontWeight: 600,
                      ...(p.status === "Published"
                        ? { background: T.greenLight, color: T.green }
                        : { background: T.amberLight, color: T.amber }),
                    }}>
                      {p.status === "Published" ? "● Live" : "○ Draft"}
                    </span>
                  </div>

                  {/* Key Qualifications */}
                  {quals.length > 0 && (
                    <div style={{ padding: "10px 16px", borderBottom: `1px solid ${isSelected ? `${accentColor}18` : T.border}` }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: T.inkFaint, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Key Qualifications</div>
                      {quals.slice(0, 3).map((q: string, i: number) => (
                        <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 5, marginBottom: 3 }}>
                          <span style={{ color: accentColor, fontSize: 10, marginTop: 2, flexShrink: 0 }}>●</span>
                          <span style={{ fontSize: 11, color: T.inkMid, lineHeight: 1.4 }}>{q}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Footer */}
                  <div style={{ padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: T.inkFaint }}>
                      <span style={{ fontWeight: 700, color: isSelected ? accentColor : T.ink, fontSize: 15 }}>{displayCount}</span> applicants
                    </span>
                    {isSelected && (
                      <span style={{ fontSize: 10, fontWeight: 700, background: accentColor, color: "#fff", borderRadius: 99, padding: "2px 9px" }}>Selected</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab switcher */}
      <div style={{ display: "flex", gap: 0, marginBottom: 20 }}>
        {[
          { key: "job" as Tab, label: isMobile ? "Job Post" : "Job Post Applications", count: jobCount, accent: T.blue, light: T.blueLight },
          { key: "general" as Tab, label: isMobile ? "Profiles" : "General Applications (Profiles)", count: genCount, accent: T.tealDark, light: T.tealLight },
        ].map((t, i) => (
          <button
            key={t.key}
            onClick={() => {
              setTab(t.key);
              setFilter("All");
              setSearch("");
            }}
            style={{
              background: tab === t.key ? t.light : T.white,
              color: tab === t.key ? t.accent : T.inkLight,
              border: `1.5px solid ${tab === t.key ? t.accent : T.border}`,
              borderRight: i === 0 ? "none" : undefined,
              borderRadius: i === 0 ? "10px 0 0 10px" : "0 10px 10px 0",
              padding: isMobile ? "8px 12px" : "10px 20px",
              fontSize: isMobile ? 12 : 13,
              fontWeight: tab === t.key ? 700 : 500,
              cursor: "pointer",
              display: "flex", alignItems: "center", gap: isMobile ? 6 : 8,
              transition: "all 0.15s", flex: 1, justifyContent: "center",
            }}
          >
            <span>{t.label}</span>
            <span style={{ background: tab === t.key ? t.accent : T.border, color: tab === t.key ? "#fff" : T.inkLight, borderRadius: 99, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Status filter pills */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            style={{
              background: filter === status ? accentColor : T.white,
              color: filter === status ? "#fff" : T.ink,
              border: `1px solid ${filter === status ? accentColor : T.border}`,
              borderRadius: 999, padding: isMobile ? "4px 10px" : "6px 14px",
              fontSize: isMobile ? 11 : 12, fontWeight: 700, cursor: "pointer", transition: "all 0.15s",
            }}
          >
            {status}
            {status !== "All" && counts[status] !== undefined && (
              <span style={{ marginLeft: 4, opacity: 0.7 }}>({counts[status]})</span>
            )}
          </button>
        ))}
      </div>

      {isMobile ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            overflowY: "auto",
            height: "calc(100vh - 280px)",
        }}>
          {filtered.map((a) => {
            let touchStartX = 0;
            const handleTouchStart = (e: React.TouchEvent) => {
              touchStartX = e.touches[0].clientX;
            };
            const handleTouchEnd = (e: React.TouchEvent) => {
              const touchEndX = e.changedTouches[0].clientX;
              const diff = touchEndX - touchStartX;
              const now = Date.now();
              const lastTap = lastTapTimeRef.current[a.id] ?? 0;
              // Detect double tap (within 300ms and minimal horizontal movement)
              if (now - lastTap < 300 && Math.abs(diff) < 30) {
                // Double tap: open details modal
                setSelectedApp(a);
                // Reset last tap to avoid triple taps
                lastTapTimeRef.current[a.id] = 0;
                return; // skip swipe handling
              }
              // Update last tap timestamp for next detection
              lastTapTimeRef.current[a.id] = now;
              // Swipe handling
              if (diff > 80) {
                // Right swipe → shortlist
                updateStatus(a, "Shortlisted");
              } else if (diff < -80) {
                // Left swipe → reject
                updateStatus(a, "Rejected");
              }
            };



            return (
              <div
                key={a.id}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                style={{
                  flexShrink: 0,
                  height: "calc(100vh - 300px)",
                  minHeight: 460,
                  scrollSnapAlign: "start",
                  borderRadius: 16,
                  background: "linear-gradient(135deg, #72102a 0%, #3a0010 100%)",
                  color: "#fff",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: 24,
                  position: "relative",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
                  cursor: "pointer",
                }}              >
                {/* Top Stories Progress Bars */}
                <div>
                  <div style={{ display: "flex", gap: 4, width: "100%", marginBottom: 16 }}>
                    {statuses.slice(1).map((s) => {
                      const currentIdx = statuses.indexOf(a.status);
                      const isActive = statuses.indexOf(s) <= currentIdx;
                      return (
                        <div
                          key={s}
                          style={{
                            flex: 1,
                            height: 3,
                            background: isActive ? T.accent : "rgba(255,255,255,0.25)",
                            borderRadius: 2,
                          }}
                        />
                      );
                    })}
                  </div>

                  {/* Header info */}
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    {avatar(a.name, 56, 16)}
                    <div>
                      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>{a.name}</h3>
                      <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 2 }}>
                        {isJob ? a.role : a.preferredRole || "—"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Details (Glassmorphic look) */}
                <div
                  style={{
                    background: "rgba(255,255,255,0.1)",
                    backdropFilter: "blur(8px)",
                    borderRadius: 12,
                    padding: 16,
                    border: "1px solid rgba(255,255,255,0.15)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 10, textTransform: "uppercase", color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>App ID</div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{a.id}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, textTransform: "uppercase", color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>Experience</div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{a.exp}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, textTransform: "uppercase", color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>Applied</div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{a.applied}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, textTransform: "uppercase", color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>Status</div>
                      <div style={{ marginTop: 2 }}><Badge label={a.status} variant={statusVariant(a.status)} /></div>
                    </div>
                  </div>

                  {isJob && a.referredBy && (
                    <div>
                      <div style={{ fontSize: 10, textTransform: "uppercase", color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>Referred By</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: T.accent }}>{a.referredBy}</div>
                    </div>
                  )}

                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 8, marginTop: 4 }}>
                    <div style={{ fontSize: 10, textTransform: "uppercase", color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>Email</div>
                    <div style={{ fontSize: 12, overflow: "hidden", textOverflow: "ellipsis" }}>{a.email}</div>
                  </div>
                </div>

                {/* Footer hints */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                  <div style={{ display: "flex", gap: 12, fontSize: 11, color: "rgba(255,255,255,0.45)" }}>
                    <span>👈 Swipe Left → Reject</span>
                    <span style={{ opacity: 0.4 }}>|</span>
                    <span>👉 Swipe Right → Shortlist</span>
                    <span style={{ opacity: 0.4 }}>|</span>
                    <span>✌️ Double‑click → Full Details</span>
                  </div>
                  <div style={{ display: "flex", gap: 8, width: "100%" }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setStatusModalApp(a);
                        setNewStatus(a.status);
                      }}
                      style={{
                        flex: 1,
                        background: T.accent,
                        color: "#fff",
                        border: "none",
                        borderRadius: 8,
                        padding: "10px 16px",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
                      }}
                    >
                      Change Status
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ padding: "40px 24px", textAlign: "center", color: T.inkFaint, fontSize: 13 }}>
              No records found.
            </div>
          )}
        </div>
      ) : (
        <Card>
          <div style={{
            padding: "12px 14px",
            borderBottom: `1px solid ${T.border}`,
            display: "flex", justifyContent: "space-between", alignItems: "center",
            gap: 8,
          }}>
            <Input
              placeholder={isJob ? "Search candidate, role, email..." : "Search candidate, preferred role, email..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ maxWidth: 360, flex: 1, minWidth: 0 }}
            />
            <span style={{ fontSize: 12, color: T.inkFaint, fontWeight: 600, whiteSpace: "nowrap" }}>
              {filtered.length} of {data.length}
            </span>
          </div>

          {isJob ? (
            <Table
              cols={["App ID", "Candidate", "Role", "Job Post", "Experience", "Qualification", "Referred By", "Applied Date", "Status", "Actions"]}
              onRowClick={(index) => setSelectedApp(filtered[index])}
              onRowDoubleClick={(index) => updateStatus(filtered[index], "Shortlisted")}
              rows={filtered.map((a) => [
                <Mono v={a.id} />,
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {avatar(a.name)}
                  <div>
                    <strong>{a.name}</strong>
                    <div style={{ fontSize: 11, color: T.inkFaint }}>{a.email}</div>
                  </div>
                </div>,
                a.role,
                <span style={{ fontSize: 12, color: T.inkMid }}>{a.jobPostingId || "—"}</span>,
                a.exp,
                a.qualification || "—",
                <span style={{ fontWeight: 600, color: a.referredBy && a.referredBy !== "None" ? T.accentDark : T.inkLight }}>{a.referredBy || "—"}</span>,
                a.applied,
                <Badge label={a.status} variant={statusVariant(a.status)} />,
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setStatusModalApp(a);
                      setNewStatus(a.status);
                    }}
                    style={actionBtnStyle("status")}
                  >
                    Status
                  </button>
                </div>,
              ])}
            />
          ) : (
            <Table
              cols={["App ID", "Candidate", "Preferred Role", "Department", "Experience", "Qualification", "Applied Date", "Status", "Actions"]}
              onRowClick={(index) => setSelectedApp(filtered[index])}
              onRowDoubleClick={(index) => updateStatus(filtered[index], "Shortlisted")}
              rows={filtered.map((a) => [
                <Mono v={a.id} />,
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {avatar(a.name)}
                  <div>
                    <strong>{a.name}</strong>
                    <div style={{ fontSize: 11, color: T.inkFaint }}>{a.email}</div>
                  </div>
                </div>,
                a.preferredRole || "—",
                <span style={{ fontSize: 12, color: T.inkMid }}>{a.preferredDept || "—"}</span>,
                a.exp,
                a.qualification || "—",
                a.applied,
                <Badge label={a.status} variant={statusVariant(a.status)} />,
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setStatusModalApp(a);
                      setNewStatus(a.status);
                    }}
                    style={actionBtnStyle("status")}
                  >
                    Status
                  </button>
                </div>,
              ])}
            />
          )}
        </Card>
      )}

      {/* Detail Modal */}
      <Modal open={!!selectedApp} onClose={() => setSelectedApp(null)} maxWidth={680}>
        {selectedApp && (
          <>
            <ModalHeader title={isJob ? "Job Application Details" : "General Application Details"} onClose={() => setSelectedApp(null)} />
            <div
              style={{
                display: "flex", alignItems: isMobile ? "flex-start" : "center",
                flexDirection: isMobile ? "column" : "row", gap: 16, marginBottom: 20,
                padding: 16, background: isJob ? T.blueLight : T.tealLight, borderRadius: 12,
              }}
            >
              {avatar(selectedApp.name, isMobile ? 48 : 56, isMobile ? 16 : 18)}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: isMobile ? 16 : 18, fontWeight: 800, color: T.ink }}>{selectedApp.name}</div>
                <div style={{ color: T.inkLight, fontSize: 13, marginTop: 2 }}>
                  {isJob ? selectedApp.role : selectedApp.preferredRole}
                </div>
                <div style={{ marginTop: 6 }}>
                  <Badge label={selectedApp.status} variant={statusVariant(selectedApp.status)} />
                </div>
              </div>
              <Btn label="Update Status" small variant="amber" onClick={() => { setStatusModalApp(selectedApp); setNewStatus(selectedApp.status); }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 16, marginBottom: 20 }}>
              {isJob
                ? [
                    ["Application ID", selectedApp.id],
                    ["Status", selectedApp.status],
                    ["Role Applied", selectedApp.role],
                    ["Job Posting", selectedApp.jobPostingId || "—"],
                    ["Experience", selectedApp.exp],
                    ["Qualification", selectedApp.qualification || "—"],
                    ["Referred By", selectedApp.referredBy || "—"],
                    ["Applied Date", selectedApp.applied],
                    ["Email", selectedApp.email],
                    ["Phone", selectedApp.phone || "—"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: T.inkFaint, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>{label}</div>
                      <div style={{ fontSize: 14, color: T.ink }}>{value}</div>
                    </div>
                  ))
                : [
                    ["Application ID", selectedApp.id],
                    ["Status", selectedApp.status],
                    ["Preferred Role", selectedApp.preferredRole || "—"],
                    ["Preferred Dept", selectedApp.preferredDept || "—"],
                    ["Experience", selectedApp.exp],
                    ["Qualification", selectedApp.qualification || "—"],
                    ["Applied Date", selectedApp.applied],
                    ["Email", selectedApp.email],
                    ["Phone", selectedApp.phone || "—"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: T.inkFaint, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>{label}</div>
                      <div style={{ fontSize: 14, color: T.ink }}>{value}</div>
                    </div>
                  ))}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Btn label="Close" onClick={() => setSelectedApp(null)} />
            </div>
          </>
        )}
      </Modal>

      {/* Status Update Modal */}
      <Modal open={!!statusModalApp} onClose={() => setStatusModalApp(null)} maxWidth={420}>
        {statusModalApp && (
          <>
            <ModalHeader title="Update Application Status" onClose={() => setStatusModalApp(null)} />
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                {avatar(statusModalApp.name, 40, 14)}
                <div>
                  <div style={{ fontWeight: 700, color: T.ink }}>{statusModalApp.name}</div>
                  <div style={{ fontSize: 12, color: T.inkLight }}>{isJob ? statusModalApp.role : statusModalApp.preferredRole}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <Badge label={statusModalApp.status} variant={statusVariant(statusModalApp.status)} />
                <span style={{ color: T.inkFaint, fontSize: 14 }}>&rarr;</span>
                {newStatus && newStatus !== statusModalApp.status && (
                  <Badge label={newStatus} variant={statusVariant(newStatus)} />
                )}
              </div>
              <FormField label="New Status">
                <Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} options={STATUS_OPTIONS} />
              </FormField>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <Btn label="Cancel" variant="ghost" onClick={() => setStatusModalApp(null)} />
              <Btn
                label="Update"
                onClick={() => updateStatus(statusModalApp, newStatus)}
                style={newStatus === statusModalApp.status ? { opacity: 0.4, cursor: "not-allowed" } : {}}
              />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
