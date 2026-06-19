import React, { useState, useRef } from "react";
import { T } from "../theme";
import { statusVariant } from "../theme";
import { useBreakpoint } from "../hooks";
import { Card, SectionTitle, Table, Mono, Badge, Btn, Modal, ModalHeader, FormField, Select, Input } from "../components/ui";

const TIME_OPTIONS = [
  { value: "9:00 AM", label: "9:00 AM" },
  { value: "10:00 AM", label: "10:00 AM" },
  { value: "11:00 AM", label: "11:00 AM" },
  { value: "12:00 PM", label: "12:00 PM" },
  { value: "2:00 PM", label: "2:00 PM" },
  { value: "3:00 PM", label: "3:00 PM" },
  { value: "4:00 PM", label: "4:00 PM" },
];

const MODE_OPTIONS = [
  { value: "In-Person", label: "In-Person" },
  { value: "Online", label: "Online" },
];

interface ScoreState {
  [criteria: string]: number;
}

const getRoundOrdinal = (round: number) => {
  if (round === 1) return "1st Round";
  if (round === 2) return "2nd Round";
  if (round === 3) return "3rd Round";
  return `${round}th Round`;
};

export default function InterviewPanel({
  jobApplications = [],
  setJobApplications,
  generalApplications = [],
  setGeneralApplications,
  jobPostings = [],
  interviews = [],
  setInterviews,
  panelists = [],
  setPanelists,
}: {
  jobApplications?: any[];
  setJobApplications?: React.Dispatch<React.SetStateAction<any[]>>;
  generalApplications?: any[];
  setGeneralApplications?: React.Dispatch<React.SetStateAction<any[]>>;
  jobPostings?: any[];
  interviews?: any[];
  setInterviews?: React.Dispatch<React.SetStateAction<any[]>>;
  panelists?: any[];
  setPanelists?: React.Dispatch<React.SetStateAction<any[]>>;
}) {
  const bp = useBreakpoint();
  const isMobile = bp === "mobile";

  const [search, setSearch] = useState("");
  const [selectedPostingId, setSelectedPostingId] = useState<string | null>(null);
  const [evalInterview, setEvalInterview] = useState<any>(null);
  const [scores, setScores] = useState<ScoreState>({});
  const [recommendation, setRecommendation] = useState("");
  const [remarks, setRemarks] = useState("");
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [schedulingCandidate, setSchedulingCandidate] = useState<any>(null);
  const [assigningCandidate, setAssigningCandidate] = useState<any>(null);
  const [selectedAppDetail, setSelectedAppDetail] = useState<any>(null);

  // Track the current active round view override per candidate (key: name-role)
  const [activeRoundOverrides, setActiveRoundOverrides] = useState<Record<string, number>>({});

  // Form for Schedule Modal
  const [scheduleForm, setScheduleForm] = useState({
    date: "",
    time: "",
    mode: "In-Person",
    meetingLink: "",
  });

  // Form for Add Panelist
  const [newPanelistName, setNewPanelistName] = useState("");
  const [newPanelistEmail, setNewPanelistEmail] = useState("");
  const [newPanelistPhone, setNewPanelistPhone] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const criteria = ["Subject Knowledge", "Communication Skills", "Demo Class / Task", "Classroom Management"];

  // Filter out candidates from Applications where status === "Shortlisted"
  const shortlistedCandidates = [
    ...jobApplications
      .filter((a) => a.status === "Shortlisted")
      .map((a) => ({
        id: a.id,
        name: a.name,
        email: a.email,
        phone: a.phone || "",
        role: a.role,
        jobPostingId: a.jobPostingId,
        referredBy: a.referredBy || "None",
        exp: a.exp,
        qualification: a.qualification || "—",
        applied: a.applied,
        sourceType: "job" as const,
      })),
    ...generalApplications
      .filter((a) => a.status === "Shortlisted")
      .map((a) => ({
        id: a.id,
        name: a.name,
        email: a.email,
        phone: a.phone || "",
        role: a.preferredRole || "General",
        jobPostingId: null,
        referredBy: "None",
        exp: a.exp,
        qualification: a.qualification || "—",
        applied: a.applied,
        sourceType: "general" as const,
      })),
  ];

  // Get active round for candidate, defaulting to highest scheduled round or 1
  const getCandidateActiveRound = (name: string, role: string) => {
    const override = activeRoundOverrides[`${name}-${role}`];
    if (override !== undefined) return override;

    const candInts = interviews.filter((i) => i.candidate === name && i.role === role);
    if (candInts.length > 0) {
      return Math.max(...candInts.map((i) => i.round || 1));
    }
    return 1;
  };

  // Resolve interview details specifically for the candidate's active round
  const candidatesWithInterviews = shortlistedCandidates.map((c) => {
    const activeRound = getCandidateActiveRound(c.name, c.role);
    const interview = interviews.find(
      (i) => i.candidate === c.name && i.role === c.role && i.round === activeRound
    ) || {
      id: `INT-${c.id}-${activeRound}`,
      candidate: c.name,
      role: c.role,
      date: "",
      time: "",
      panel: [],
      score: null,
      rec: "—",
      status: "Pending",
      mode: "In-Person",
      meetingLink: "",
      round: activeRound,
    };
    return {
      ...c,
      activeRound,
      interview,
    };
  });

  // Enrich job postings with shortlisted candidate counts for the carousel
  const enrichedPostings = jobPostings.map((p) => {
    const count = shortlistedCandidates.filter((c) => c.jobPostingId === p.id || c.role === p.role).length;
    return {
      ...p,
      count,
    };
  });

  const selectedRole = enrichedPostings.find((p) => p.id === selectedPostingId)?.role ?? null;

  const filteredCandidates = candidatesWithInterviews.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.role.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());

    if (selectedPostingId) {
      const matchesPosting = c.jobPostingId === selectedPostingId || c.role === selectedRole;
      return matchesSearch && matchesPosting;
    }
    return matchesSearch;
  });

  const handleIncrementCandidateRound = (c: any, currentRound: number) => {
    const newRound = Math.min(5, currentRound + 1);
    setActiveRoundOverrides((prev) => ({
      ...prev,
      [`${c.name}-${c.role}`]: newRound,
    }));
  };

  const handleDecrementCandidateRound = (c: any, currentRound: number) => {
    const newRound = Math.max(1, currentRound - 1);
    setActiveRoundOverrides((prev) => ({
      ...prev,
      [`${c.name}-${c.role}`]: newRound,
    }));
  };

  const handleAddPanelist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPanelistName || !newPanelistEmail || !newPanelistPhone) {
      alert("Please fill all panelist fields.");
      return;
    }
    if (!setPanelists) return;
    setPanelists((prev) => [
      ...prev,
      { name: newPanelistName, email: newPanelistEmail, phone: newPanelistPhone },
    ]);
    setNewPanelistName("");
    setNewPanelistEmail("");
    setNewPanelistPhone("");
  };

  const handleOpenSchedule = (candidate: any) => {
    setSchedulingCandidate(candidate);
    const inv = candidate.interview;
    setScheduleForm({
      date: inv.date || "",
      time: inv.time || "",
      mode: inv.mode || "In-Person",
      meetingLink: inv.meetingLink || "",
    });
    setShowScheduleModal(true);
  };

  const handleSaveSchedule = () => {
    if (!scheduleForm.date || !scheduleForm.time) {
      alert("Please select date and time.");
      return;
    }
    if (scheduleForm.mode === "Online" && !scheduleForm.meetingLink) {
      alert("Please provide a meeting link for online interviews.");
      return;
    }
    if (!setInterviews || !schedulingCandidate) return;

    setInterviews((prev) => {
      const exists = prev.some(
        (i) =>
          i.candidate === schedulingCandidate.name &&
          i.role === schedulingCandidate.role &&
          i.round === schedulingCandidate.activeRound
      );
      if (exists) {
        return prev.map((i) =>
          i.candidate === schedulingCandidate.name &&
          i.role === schedulingCandidate.role &&
          i.round === schedulingCandidate.activeRound
            ? {
                ...i,
                date: scheduleForm.date,
                time: scheduleForm.time,
                mode: scheduleForm.mode,
                meetingLink: scheduleForm.mode === "Online" ? scheduleForm.meetingLink : "",
              }
            : i
        );
      } else {
        return [
          ...prev,
          {
            id: `INT-${schedulingCandidate.id}-${schedulingCandidate.activeRound}`,
            candidate: schedulingCandidate.name,
            role: schedulingCandidate.role,
            date: scheduleForm.date,
            time: scheduleForm.time,
            panel: [],
            score: null,
            rec: "—",
            status: "Pending",
            mode: scheduleForm.mode,
            meetingLink: scheduleForm.mode === "Online" ? scheduleForm.meetingLink : "",
            round: schedulingCandidate.activeRound,
          },
        ];
      }
    });

    setShowScheduleModal(false);
    setSchedulingCandidate(null);
  };

  const handleTogglePanelistForCandidate = (panelistName: string) => {
    if (!assigningCandidate || !setInterviews) return;
    setInterviews((prev) => {
      const exists = prev.some(
        (i) =>
          i.candidate === assigningCandidate.name &&
          i.role === assigningCandidate.role &&
          i.round === assigningCandidate.activeRound
      );
      let updatedList = [];
      if (exists) {
        updatedList = prev.map((i) => {
          if (
            i.candidate === assigningCandidate.name &&
            i.role === assigningCandidate.role &&
            i.round === assigningCandidate.activeRound
          ) {
            const panel = i.panel || [];
            const newPanel = panel.includes(panelistName)
              ? panel.filter((p: string) => p !== panelistName)
              : [...panel, panelistName];
            return { ...i, panel: newPanel };
          }
          return i;
        });
      } else {
        updatedList = [
          ...prev,
          {
            id: `INT-${assigningCandidate.id}-${assigningCandidate.activeRound}`,
            candidate: assigningCandidate.name,
            role: assigningCandidate.role,
            date: "",
            time: "",
            panel: [panelistName],
            score: null,
            rec: "—",
            status: "Pending",
            mode: "In-Person",
            meetingLink: "",
            round: assigningCandidate.activeRound,
          },
        ];
      }
      const updatedCand = updatedList.find(
        (i) =>
          i.candidate === assigningCandidate.name &&
          i.role === assigningCandidate.role &&
          i.round === assigningCandidate.activeRound
      );
      setAssigningCandidate((prevCand: any) => ({
        ...prevCand,
        interview: { ...prevCand.interview, panel: updatedCand?.panel || [] },
      }));
      return updatedList;
    });
  };

  const submitEvaluation = () => {
    if (!recommendation) {
      alert("Please select a recommendation.");
      return;
    }
    if (!setInterviews || !evalInterview) return;

    const scoreValues = Object.values(scores);
    const avgScore = scoreValues.length > 0 ? Math.round((scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length) * 20) : null;
    
    setInterviews((prev) => {
      const exists = prev.some(
        (i) =>
          i.candidate === evalInterview.candidate &&
          i.role === evalInterview.role &&
          i.round === evalInterview.round
      );
      if (exists) {
        return prev.map((i) =>
          i.candidate === evalInterview.candidate &&
          i.role === evalInterview.role &&
          i.round === evalInterview.round
            ? { ...i, score: avgScore, rec: recommendation, status: "Completed", remarks }
            : i
        );
      } else {
        return [
          ...prev,
          {
            id: evalInterview.id || `INT-${Date.now()}`,
            candidate: evalInterview.candidate,
            role: evalInterview.role,
            date: evalInterview.date || "",
            time: evalInterview.time || "",
            panel: evalInterview.panel || [],
            score: avgScore,
            rec: recommendation,
            status: "Completed",
            mode: evalInterview.mode || "In-Person",
            meetingLink: evalInterview.meetingLink || "",
            round: evalInterview.round,
            remarks,
          },
        ];
      }
    });

    setEvalInterview(null);
    setScores({});
    setRecommendation("");
    setRemarks("");
  };

  const scrollCarousel = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });
    }
  };

  const selectPosting = (id: string | null) => {
    setSelectedPostingId((prev) => (prev === id ? null : id));
    setSearch("");
  };

  const avatar = (name: string, size = 32, fontSize = 12) => (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: T.primaryLight,
        color: T.primary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize,
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      {name.split(" ").map((n: string) => n[0]).join("")}
    </div>
  );

  const actionBtnStyle = (variant: "primary" | "secondary" | "success" | "amber") => ({
    border: "none",
    background:
      variant === "primary"
        ? T.primaryLight
        : variant === "success"
        ? T.greenLight
        : variant === "amber"
        ? T.accentLight
        : T.skyLight,
    color:
      variant === "primary"
        ? T.primary
        : variant === "success"
        ? T.green
        : variant === "amber"
        ? T.accentDark
        : T.sky,
    borderRadius: 8,
    padding: "6px 10px",
    cursor: "pointer",
    fontWeight: 700 as const,
    fontSize: 11,
    whiteSpace: "nowrap" as const,
  });

  const modeCell = (mode: string) => {
    const isOnline = mode === "Online";
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          fontSize: 11,
          fontWeight: 700,
          background: isOnline ? T.skyLight : T.primaryLight,
          color: isOnline ? T.sky : T.primary,
          borderRadius: 99,
          padding: "3px 10px",
          border: `1px solid ${isOnline ? "#BAE6FD" : "#E8D0D8"}`,
        }}
      >
        {isOnline ? "💻" : "🏢"} {mode}
      </span>
    );
  };

  const meetingLinkCell = (link: string, mode: string) => {
    if (mode === "In-Person") {
      return <span style={{ fontSize: 12, color: T.inkFaint, fontStyle: "italic" }}>On-site</span>;
    }
    if (link) {
      return (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: 12,
            color: T.primary,
            fontWeight: 600,
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            maxWidth: 160,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ fontSize: 13 }}>🔗</span>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{link.replace(/^https?:\/\//, "")}</span>
        </a>
      );
    }
    return <span style={{ fontSize: 11, color: T.inkFaint }}>—</span>;
  };

  const tableCols = isMobile
    ? ["Candidate", "Round", "Date & Time", "Actions"]
    : [
        "Candidate",
        "Role",
        "Round",
        "Assigned Panelists",
        "Mode",
        "Date & Time",
        "Meeting Link",
        "Score",
        "Rec",
        "Status",
        "Actions",
      ];

  const tableRows = filteredCandidates.map((c) => {
    const i = c.interview;
    const rnd = c.activeRound;

    if (isMobile) {
      return [
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {avatar(c.name, 28, 10)}
          <div>
            <strong style={{ color: T.ink, fontSize: 13 }}>{c.name}</strong>
            <div style={{ fontSize: 10, color: T.inkFaint }}>{c.role}</div>
          </div>
        </div>,
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ display: "flex", alignItems: "center", gap: 4 }}
        >
          <button
            onClick={() => handleDecrementCandidateRound(c, rnd)}
            disabled={rnd <= 1}
            style={{
              width: 18, height: 18, borderRadius: 4, border: "none",
              background: rnd <= 1 ? T.border : T.primary, color: "#fff",
              cursor: rnd <= 1 ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: "bold"
            }}
          >
            -
          </button>
          <span style={{ fontSize: 11, fontWeight: 700, minWidth: 50, textAlign: "center" }}>
            {getRoundOrdinal(rnd)}
          </span>
          <button
            onClick={() => handleIncrementCandidateRound(c, rnd)}
            disabled={rnd >= 5}
            style={{
              width: 18, height: 18, borderRadius: 4, border: "none",
              background: rnd >= 5 ? T.border : T.primary, color: "#fff",
              cursor: rnd >= 5 ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: "bold"
            }}
          >
            +
          </button>
        </div>,
        <div>
          {i.date ? (
            <>
              <div style={{ fontSize: 11, fontWeight: 600, color: T.ink }}>{i.date}</div>
              <div style={{ fontSize: 10, color: T.inkFaint }}>{i.time}</div>
            </>
          ) : (
            <span style={{ fontSize: 11, color: T.inkFaint, fontStyle: "italic" }}>Not scheduled</span>
          )}
        </div>,
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleOpenSchedule(c);
            }}
            style={actionBtnStyle("primary")}
          >
            Schedule
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setAssigningCandidate(c);
            }}
            style={actionBtnStyle("amber")}
          >
            Panelist
          </button>
          {i.date && i.status === "Pending" && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEvalInterview(i);
              }}
              style={actionBtnStyle("success")}
            >
              Evaluate
            </button>
          )}
        </div>,
      ];
    }

    return [
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {avatar(c.name, 32, 11)}
        <div>
          <strong style={{ color: T.ink }}>{c.name}</strong>
          <div style={{ fontSize: 11, color: T.inkFaint }}>{c.email}</div>
        </div>
      </div>,
      c.role,
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
      >
        <button
          onClick={() => handleDecrementCandidateRound(c, rnd)}
          disabled={rnd <= 1}
          style={{
            width: 20, height: 20, borderRadius: 4, border: "none",
            background: rnd <= 1 ? T.border : T.primary,
            color: "#fff", fontWeight: "bold", cursor: rnd <= 1 ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11
          }}
        >
          -
        </button>
        <span style={{ fontSize: 12, fontWeight: 700, minWidth: 65, textAlign: "center" }}>
          {getRoundOrdinal(rnd)}
        </span>
        <button
          onClick={() => handleIncrementCandidateRound(c, rnd)}
          disabled={rnd >= 5}
          style={{
            width: 20, height: 20, borderRadius: 4, border: "none",
            background: rnd >= 5 ? T.border : T.primary,
            color: "#fff", fontWeight: "bold", cursor: rnd >= 5 ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11
          }}
        >
          +
        </button>
      </div>,
      <div style={{ fontSize: 12, color: T.inkMid }}>
        {i.panel && i.panel.length > 0 ? i.panel.join(", ") : <span style={{ color: T.inkFaint, fontStyle: "italic" }}>TBD</span>}
      </div>,
      modeCell(i.mode || "In-Person"),
      <div>
        {i.date ? (
          <>
            <div style={{ fontSize: 13, fontWeight: 600, color: T.ink }}>{i.date}</div>
            <div style={{ fontSize: 11, color: T.inkFaint }}>{i.time}</div>
          </>
        ) : (
          <span style={{ fontSize: 12, color: T.inkFaint, fontStyle: "italic" }}>Not scheduled</span>
        )}
      </div>,
      meetingLinkCell(i.meetingLink || "", i.mode),
      i.score !== null ? (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 800,
            background: i.score >= 80 ? T.greenLight : i.score >= 60 ? T.amberLight : T.redLight,
            color: i.score >= 80 ? T.green : i.score >= 60 ? T.amber : T.red,
          }}
        >
          {i.score}
        </div>
      ) : (
        <span style={{ color: T.inkFaint }}>—</span>
      ),
      i.rec !== "—" ? <Badge label={i.rec} variant={statusVariant(i.rec)} /> : <span style={{ color: T.inkFaint }}>—</span>,
      <Badge label={i.status} variant={statusVariant(i.status)} />,
      <div style={{ display: "flex", gap: 6 }}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleOpenSchedule(c);
          }}
          style={actionBtnStyle("primary")}
        >
          Schedule
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setAssigningCandidate(c);
          }}
          style={actionBtnStyle("amber")}
        >
          Panelist
        </button>
        {i.date && i.status === "Pending" && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setEvalInterview(i);
            }}
            style={actionBtnStyle("success")}
          >
            Evaluate
          </button>
        )}
      </div>,
    ];
  });

  return (
    <div>
      <SectionTitle
        title="Interview Panel"
        sub="Manage shortlisted candidates, schedule interviews, and assign panel members"
        action={
          <form
            onSubmit={handleAddPanelist}
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              flexWrap: "wrap",
              background: T.white,
              border: `1.5px solid ${T.border}`,
              borderRadius: 10,
              padding: "6px 12px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 700, color: T.inkMid }}>Add Panelist:</span>
            <input
              placeholder="Name"
              value={newPanelistName}
              onChange={(e) => setNewPanelistName(e.target.value)}
              style={{ width: 100, border: `1.5px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", fontSize: 11, outline: "none" }}
              required
            />
            <input
              placeholder="Email"
              type="email"
              value={newPanelistEmail}
              onChange={(e) => setNewPanelistEmail(e.target.value)}
              style={{ width: 120, border: `1.5px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", fontSize: 11, outline: "none" }}
              required
            />
            <input
              placeholder="Phone"
              value={newPanelistPhone}
              onChange={(e) => setNewPanelistPhone(e.target.value)}
              style={{ width: 100, border: `1.5px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", fontSize: 11, outline: "none" }}
              required
            />
            <button
              type="submit"
              style={{
                background: T.primary,
                color: "#fff",
                border: "none",
                borderRadius: 6,
                padding: "5px 10px",
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Add
            </button>
          </form>
        }
      />

      {/* Job filter carousel */}
      {enrichedPostings.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: T.inkMid }}>
              {selectedPostingId ? (
                <span>
                  Filtering by <span style={{ color: T.primary }}>{selectedRole}</span>
                  <button
                    onClick={() => selectPosting(null)}
                    style={{
                      marginLeft: 8,
                      fontSize: 11,
                      color: T.inkFaint,
                      background: "none",
                      border: `1px solid ${T.border}`,
                      borderRadius: 6,
                      padding: "2px 8px",
                      cursor: "pointer",
                    }}
                  >
                    Clear ×
                  </button>
                </span>
              ) : (
                <span style={{ color: T.inkFaint }}>Select a job to filter shortlisted candidates</span>
              )}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => scrollCarousel("left")}
                style={{
                  background: T.surface,
                  border: `1.5px solid ${T.border}`,
                  borderRadius: 8,
                  width: 32,
                  height: 32,
                  cursor: "pointer",
                  fontSize: 16,
                  color: T.inkMid,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ‹
              </button>
              <button
                onClick={() => scrollCarousel("right")}
                style={{
                  background: T.surface,
                  border: `1.5px solid ${T.border}`,
                  borderRadius: 8,
                  width: 32,
                  height: 32,
                  cursor: "pointer",
                  fontSize: 16,
                  color: T.inkMid,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ›
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="carousel-scroll"
            style={{
              display: "flex",
              gap: 14,
              overflowX: "auto",
              scrollSnapType: "x mandatory",
              paddingBottom: 8,
              WebkitOverflowScrolling: "touch",
            }}
          >
            {/* All tile */}
            <div
              onClick={() => selectPosting(null)}
              style={{
                flexShrink: 0,
                width: 200,
                scrollSnapAlign: "start",
                border: `2px solid ${!selectedPostingId ? T.primary : T.border}`,
                borderRadius: 14,
                padding: "16px 18px",
                cursor: "pointer",
                background: !selectedPostingId ? T.primaryLight : T.surface,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "all 0.15s",
                minHeight: 140,
              }}
            >
              <div style={{ fontSize: 24, opacity: 0.5 }}>◈</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: !selectedPostingId ? T.primary : T.ink, textAlign: "center" }}>
                All Shortlisted
              </div>
              <div style={{ fontSize: 11, color: T.inkFaint, textAlign: "center" }}>
                {shortlistedCandidates.length} candidates
              </div>
            </div>

            {enrichedPostings.map((p) => {
              const isSelected = selectedPostingId === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => selectPosting(p.id)}
                  style={{
                    flexShrink: 0,
                    width: isMobile ? 240 : 280,
                    scrollSnapAlign: "start",
                    border: `2px solid ${isSelected ? T.primary : T.border}`,
                    borderRadius: 14,
                    padding: "14px 16px",
                    cursor: "pointer",
                    background: isSelected ? T.primaryLight : T.surface,
                    transition: "all 0.18s",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: 140,
                  }}
                >
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 4 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: T.ink, lineHeight: 1.3, flex: 1 }}>{p.role}</div>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          borderRadius: 99,
                          padding: "2px 7px",
                          background: p.type === "Full-time" ? T.primaryLight : T.tealLight,
                          color: p.type === "Full-time" ? T.primary : T.teal,
                        }}
                      >
                        {p.type}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: T.inkLight }}>{p.channel} Posting</div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                    <span style={{ fontSize: 12, color: T.inkMid }}>
                      <strong>{p.count}</strong> shortlisted
                    </span>
                    {isSelected && (
                      <span style={{ fontSize: 10, fontWeight: 700, background: T.primary, color: "#fff", borderRadius: 99, padding: "2px 8px" }}>
                        Selected
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main candidate list board */}
      <Card>
        <div
          style={{
            padding: "12px 14px",
            borderBottom: `1px solid ${T.border}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Input
            placeholder="Search candidate name, role, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 360, flex: 1, minWidth: 0 }}
          />
          <span style={{ fontSize: 12, color: T.inkFaint, fontWeight: 600, whiteSpace: "nowrap" }}>
            {filteredCandidates.length} of {candidatesWithInterviews.length} shortlisted
          </span>
        </div>

        <Table
          cols={tableCols}
          onRowClick={(index) => setSelectedAppDetail(filteredCandidates[index])}
          rows={tableRows}
        />
      </Card>

      {/* Schedule Interview Modal */}
      <Modal open={showScheduleModal} onClose={() => { setShowScheduleModal(false); setSchedulingCandidate(null); }} maxWidth={480}>
        <ModalHeader title="Schedule Interview" onClose={() => { setShowScheduleModal(false); setSchedulingCandidate(null); }} />
        {schedulingCandidate && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: T.canvas, borderRadius: 10, padding: 12, border: `1px solid ${T.border}` }}>
              <strong>{schedulingCandidate.name}</strong>
              <div style={{ fontSize: 12, color: T.inkLight, marginTop: 2 }}>
                {schedulingCandidate.role} · {getRoundOrdinal(schedulingCandidate.activeRound)}
              </div>
            </div>

            <FormField label="Interview Date" required>
              <Input
                type="date"
                value={scheduleForm.date}
                onChange={(e) => setScheduleForm((p) => ({ ...p, date: e.target.value }))}
              />
            </FormField>

            <FormField label="Time Slot" required>
              <Select
                value={scheduleForm.time}
                onChange={(e) => setScheduleForm((p) => ({ ...p, time: e.target.value }))}
                options={TIME_OPTIONS}
                placeholder="Select time…"
              />
            </FormField>

            <FormField label="Interview Mode" required>
              <Select
                value={scheduleForm.mode}
                onChange={(e) => setScheduleForm((p) => ({ ...p, mode: e.target.value, meetingLink: e.target.value === "In-Person" ? "" : p.meetingLink }))}
                options={MODE_OPTIONS}
              />
            </FormField>

            {scheduleForm.mode === "Online" && (
              <FormField label="Meeting Link" required>
                <Input
                  placeholder="https://meet.google.com/xxx-xxx-xxx"
                  value={scheduleForm.meetingLink}
                  onChange={(e) => setScheduleForm((p) => ({ ...p, meetingLink: e.target.value }))}
                />
              </FormField>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 12, justifyContent: "flex-end" }}>
              <Btn label="Cancel" variant="ghost" onClick={() => { setShowScheduleModal(false); setSchedulingCandidate(null); }} />
              <Btn label="Save Schedule" onClick={handleSaveSchedule} />
            </div>
          </div>
        )}
      </Modal>

      {/* Assign Panelist Modal */}
      <Modal open={!!assigningCandidate} onClose={() => setAssigningCandidate(null)} maxWidth={440}>
        <ModalHeader title="Assign Panelists" onClose={() => setAssigningCandidate(null)} />
        {assigningCandidate && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: T.canvas, borderRadius: 10, padding: 12, border: `1px solid ${T.border}`, marginBottom: 4 }}>
              <strong>{assigningCandidate.name}</strong>
              <div style={{ fontSize: 12, color: T.inkLight, marginTop: 2 }}>
                {assigningCandidate.role} · {getRoundOrdinal(assigningCandidate.activeRound)}
              </div>
            </div>

            <FormField label="Available Panel Members">
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 240, overflowY: "auto", paddingRight: 4 }}>
                {panelists.map((p) => {
                  const isAssigned = (assigningCandidate.interview?.panel || []).includes(p.name);
                  return (
                    <div
                      key={p.name}
                      onClick={() => handleTogglePanelistForCandidate(p.name)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "10px 12px",
                        border: `1.5px solid ${isAssigned ? T.primary : T.border}`,
                        borderRadius: 8,
                        background: isAssigned ? T.primaryLight : T.white,
                        cursor: "pointer",
                        transition: "all 0.1s",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: isAssigned ? T.primary : T.ink }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: T.inkFaint }}>{p.email} · {p.phone}</div>
                      </div>
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 4,
                          border: `2px solid ${isAssigned ? T.primary : T.borderMid}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: isAssigned ? T.primary : T.white,
                          color: "#fff",
                          fontSize: 12,
                          fontWeight: "bold",
                        }}
                      >
                        {isAssigned ? "✓" : ""}
                      </div>
                    </div>
                  );
                })}
              </div>
            </FormField>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
              <Btn label="Done" onClick={() => setAssigningCandidate(null)} />
            </div>
          </div>
        )}
      </Modal>

      {/* Candidate Details Modal */}
      <Modal open={!!selectedAppDetail} onClose={() => setSelectedAppDetail(null)} maxWidth={640}>
        {selectedAppDetail && (
          <>
            <ModalHeader title="Shortlisted Candidate Details" onClose={() => setSelectedAppDetail(null)} />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginBottom: 20,
                padding: 16,
                background: T.primaryLight,
                borderRadius: 12,
              }}
            >
              {avatar(selectedAppDetail.name, 56, 18)}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: T.ink }}>{selectedAppDetail.name}</div>
                <div style={{ color: T.inkLight, fontSize: 13, marginTop: 2 }}>{selectedAppDetail.role}</div>
                <div style={{ marginTop: 6 }}>
                  <Badge label="Shortlisted" variant="primary" />
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 16, marginBottom: 20 }}>
              {[
                ["Application ID", selectedAppDetail.id],
                ["Experience", selectedAppDetail.exp],
                ["Qualification", selectedAppDetail.qualification],
                ["Referred By", selectedAppDetail.referredBy],
                ["Applied Date", selectedAppDetail.applied],
                ["Email", selectedAppDetail.email],
                ["Phone", selectedAppDetail.phone || "—"],
              ].map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: T.inkFaint, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>
                    {label}
                  </div>
                  <div style={{ fontSize: 14, color: T.ink }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Rounds History Log */}
            <div style={{ marginTop: 20, borderTop: `1.5px solid ${T.border}`, paddingTop: 16 }}>
              <h3 style={{ fontSize: 13, fontWeight: 800, color: T.ink, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Interview Rounds History
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[1, 2, 3, 4, 5].map((r) => {
                  const roundInv = interviews.find(
                    (i) => i.candidate === selectedAppDetail.name && i.role === selectedAppDetail.role && i.round === r
                  );
                  if (!roundInv) {
                    return (
                      <div
                        key={r}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "8px 12px",
                          background: T.canvas,
                          borderRadius: 8,
                          border: `1.5px dashed ${T.border}`,
                        }}
                      >
                        <span style={{ fontSize: 12, fontWeight: 700, color: T.inkLight }}>{getRoundOrdinal(r)}</span>
                        <span style={{ fontSize: 11, color: T.inkFaint, fontStyle: "italic" }}>Not scheduled</span>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={r}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                        padding: 12,
                        background: T.primaryPale,
                        borderRadius: 8,
                        border: `1px solid ${T.border}`,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: T.primary }}>{getRoundOrdinal(r)}</span>
                        <Badge label={roundInv.status} variant={statusVariant(roundInv.status)} />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 11, color: T.inkMid }}>
                        <div><strong>Date & Time:</strong> {roundInv.date ? `${roundInv.date} at ${roundInv.time}` : "Not Scheduled"}</div>
                        <div><strong>Mode:</strong> {roundInv.mode || "In-Person"}</div>
                        <div><strong>Panel:</strong> {roundInv.panel?.join(", ") || "None"}</div>
                        <div><strong>Score / Rec:</strong> {roundInv.score !== null ? `${roundInv.score}/100 (${roundInv.rec})` : "Not Evaluated"}</div>
                      </div>
                      {roundInv.remarks && (
                        <div style={{ fontSize: 11, color: T.inkLight, background: "#fff", padding: 6, borderRadius: 4, border: `1px solid ${T.border}` }}>
                          <strong>Remarks:</strong> {roundInv.remarks}
                        </div>
                      )}
                      {roundInv.meetingLink && (
                        <div style={{ fontSize: 11, marginTop: 2 }}>
                          <strong>Link:</strong>{" "}
                          <a
                            href={roundInv.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: T.primary, textDecoration: "none", fontWeight: 600 }}
                          >
                            {roundInv.meetingLink}
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
              <Btn label="Close" onClick={() => setSelectedAppDetail(null)} />
            </div>
          </>
        )}
      </Modal>

      {/* Evaluation Modal */}
      <Modal open={!!evalInterview} onClose={() => setEvalInterview(null)} maxWidth={600}>
        {evalInterview && (
          <>
            <ModalHeader title={`Evaluate — ${evalInterview.candidate}`} onClose={() => setEvalInterview(null)} />
            <div style={{ background: T.canvas, borderRadius: 10, padding: "12px 14px", marginBottom: 16, border: `1px solid ${T.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <div style={{ fontSize: 13, color: T.inkMid }}>
                    <strong>{evalInterview.role}</strong> · {getRoundOrdinal(evalInterview.round)} · {evalInterview.date} at {evalInterview.time}
                  </div>
                  <div style={{ fontSize: 12, color: T.inkFaint, marginTop: 2 }}>Panel: {evalInterview.panel?.join(", ") || "None"}</div>
                </div>
                {modeCell(evalInterview.mode || "In-Person")}
              </div>
              {evalInterview.mode === "Online" && evalInterview.meetingLink && (
                <div style={{ marginTop: 10 }}>
                  <a
                    href={evalInterview.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 12, color: T.primary, fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}
                  >
                    🔗 Join Meeting
                  </a>
                </div>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12, marginBottom: 16 }}>
              {criteria.map((c) => (
                <div key={c} style={{ background: T.canvas, borderRadius: 10, padding: "12px 14px", border: `1px solid ${T.border}` }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.inkMid, marginBottom: 10 }}>{c}</div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        onClick={() => setScores((prev) => ({ ...prev, [c]: n }))}
                        style={{
                          width: 36, height: 36, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 13, fontWeight: 700, cursor: "pointer",
                          background: scores[c] >= n ? T.primary : T.primaryLight,
                          color: scores[c] >= n ? "#fff" : T.primary,
                          border: `1.5px solid ${scores[c] >= n ? T.primary : T.border}`,
                          transition: "all 0.1s",
                        }}
                      >
                        {n}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <FormField label="Overall Recommendation">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4, marginBottom: 12 }}>
                {["Selected", "Hold", "Rejected"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRecommendation(r)}
                    style={{
                      border: `1.5px solid ${recommendation === r ? T.primary : T.border}`,
                      borderRadius: 8, padding: "8px 18px", fontSize: 13, fontWeight: 700,
                      background: recommendation === r ? T.primaryLight : T.canvas,
                      color: recommendation === r ? T.primary : T.inkMid,
                      cursor: "pointer",
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </FormField>

            <FormField label="Remarks">
              <textarea
                placeholder="Any additional remarks…"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                style={{ border: `1.5px solid ${T.border}`, borderRadius: 8, padding: 10, fontSize: 13, width: "100%", minHeight: 64, resize: "vertical", boxSizing: "border-box", outline: "none", color: T.ink }}
              />
            </FormField>

            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <Btn label="Submit Evaluation" onClick={submitEvaluation} />
              <Btn label="Cancel" variant="ghost" onClick={() => setEvalInterview(null)} />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
