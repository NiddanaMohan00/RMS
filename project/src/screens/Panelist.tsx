import React, { useState } from "react";
const MAROON = "#72102a";
const GOLD = "#c9a84c";
const CREAM = "#faf8f5";

const INTERVIEWS = [
  {
    id: "INT001",
    candidate: "Amit Sharma",
    role: "Computer Science Teacher",
    date: "20 June 2026",
    time: "11:00 AM",
    interviewer: "Rajesh Kumar",
    mode: "Google Meet",
    status: "Upcoming",
    meetingLink: "https://meet.google.com/abc-defg-hij",
  },
  {
    id: "INT002",
    candidate: "Priya Das",
    role: "Mathematics Teacher",
    date: "22 June 2026",
    time: "2:00 PM",
    interviewer: "Rajesh Kumar",
    mode: "Google Meet",
    status: "Upcoming",
    meetingLink: "https://meet.google.com/xyz-defg-hij",
  },
];

const DEFAULT_FIELDS = [
  "Communication Skills",
  "Subject Knowledge",
  "Confidence",
  "Problem Solving",
  "Cultural Fit",
];

export default function Panelist() {
  const [selectedInterview, setSelectedInterview] = useState<any>(null);

  const [scores, setScores] = useState<Record<string, number>>({});
  const [customFields, setCustomFields] = useState<string[]>([]);
  const [newField, setNewField] = useState("");
  const [notes, setNotes] = useState("");
  const [recommendation, setRecommendation] = useState("Strong Hire");

  const updateScore = (field: string, value: number) => {
    setScores((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const addCustomField = () => {
    if (!newField.trim()) return;

    setCustomFields((prev) => [...prev, newField.trim()]);
    setNewField("");
  };

  const handleSubmit = () => {
  const evaluation = {
    candidate: selectedInterview?.candidate,
    role: selectedInterview?.role,
    scores,
    recommendation,
    notes,
    customFields,
    submittedAt: new Date().toISOString(),
  };

  console.log("Evaluation Submitted:", evaluation);

  alert(
    `Evaluation submitted successfully for ${selectedInterview?.candidate}`
  );

  setSelectedInterview(null);
  setScores({});
  setNotes("");
  setRecommendation("Strong Hire");
};

  return (
    <div>
      <h1
        style={{
          fontSize: 28,
          fontWeight: 800,
          marginBottom: 4,
        }}
      >
        Panelist Dashboard
      </h1>

      <div
        style={{
          color: "#64748B",
          marginBottom: 24,
        }}
      >
        Review upcoming interviews and submit candidate evaluations.
      </div>

      {/* Summary Cards */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            background: MAROON,
            color: "#fff",
            borderRadius: 16,
            padding: 20,
          }}
        >
          <div style={{ opacity: 0.85 }}>Upcoming Interviews</div>

          <div
            style={{
              fontSize: 32,
              fontWeight: 800,
              marginTop: 8,
            }}
          >
            {INTERVIEWS.length}
          </div>
        </div>

        <div
          style={{
            background: GOLD,
            color: "#fff",
            borderRadius: 16,
            padding: 20,
          }}
        >
          <div style={{ opacity: 0.85 }}>Pending Evaluations</div>

          <div
            style={{
              fontSize: 32,
              fontWeight: 800,
              marginTop: 8,
            }}
          >
            {INTERVIEWS.length}
          </div>
        </div>
      </div>

      {/* Interview Cards */}

      <div
        style={{
          display: "grid",
          gap: 16,
        }}
      >
        {INTERVIEWS.map((interview) => (
          <div
            key={interview.id}
            style={{
              background: CREAM,
              border: "1px solid #E2E8F0",
              borderRadius: 18,
              padding: 22,
              boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    background: "#DBEAFE",
                    color: "#1D4ED8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                  }}
                >
                  {interview.candidate
                    .split(" ")
                    .map((x) => x[0])
                    .join("")}
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                    }}
                  >
                    {interview.candidate}
                  </div>

                  <div
                    style={{
                      color: "#64748B",
                    }}
                  >
                    {interview.role}
                  </div>
                </div>
              </div>

              <span
                style={{
                  background: "#FEF3C7",
                  color: "#B45309",
                  padding: "6px 14px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {interview.status}
              </span>
            </div>

            <div style={{ marginBottom: 8 }}>
              📅 {interview.date} • {interview.time}
            </div>

            <div style={{ marginBottom: 8 }}>
              👨‍💼 Panelist: {interview.interviewer}
            </div>

            <div style={{ marginBottom: 10 }}>
              🎥 {interview.mode}
            </div>

            <div
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                marginBottom: 18,
              }}
            >
              <span
                style={{
                  background: "#EFF6FF",
                  color: "#2563EB",
                  padding: "5px 10px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Online Interview
              </span>

              <span
                style={{
                  background: "#ECFDF5",
                  color: "#059669",
                  padding: "5px 10px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Panel Round
              </span>
            </div>

            <div
              style={{
                display: "flex",
                gap: 12,
              }}
            >
              <a
                href={interview.meetingLink}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: MAROON,
                  color: "#fff",
                  textDecoration: "none",
                  padding: "10px 16px",
                  borderRadius: 10,
                  fontWeight: 600,
                }}
              >
                Join Interview
              </a>

              <button
                onClick={() => setSelectedInterview(interview)}
                style={{
                  border: "none",
                  background: GOLD,
                  color: MAROON,
                  padding: "10px 16px",
                  borderRadius: 10,
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                Evaluate Candidate
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}

      {selectedInterview && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999,
          }}
        >
          <div
            style={{
              width: "900px",
              maxWidth: "95vw",
              maxHeight: "90vh",
              overflowY: "auto",
              background: CREAM,
              borderRadius: 18,
            }}
          >
            <div
              style={{
                background: MAROON,
                color: "#fff",
                padding: "22px 24px",
                borderRadius: "18px 18px 0 0",
              }}
            >
              <h2 style={{ margin: 0 }}>
                Candidate Evaluation
              </h2>

              <div
                style={{
                  marginTop: 6,
                  opacity: 0.9,
                }}
              >
                {selectedInterview.candidate}
              </div>
            </div>

            <div style={{ padding: 24 }}>
              <h3>Evaluation Scorecard</h3>

              {[...DEFAULT_FIELDS, ...customFields].map((field) => (
                <div
                  key={field}
                  style={{
                    marginBottom: 20,
                  }}
                >
                  <div
                    style={{
                      marginBottom: 10,
                      fontWeight: 700,
                    }}
                  >
                    {field}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                    }}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => updateScore(field, n)}
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: "50%",
                          border: "none",
                          cursor: "pointer",
                          fontWeight: 700,
                          background:
                            scores[field] >= n
                              ? MAROON
                              : GOLD,
                          color:
                            scores[field] >= n
                              ? "#fff"
                              : MAROON,
                        }}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <hr style={{ margin: "24px 0" }} />

              <h3>Add Custom Evaluation Field</h3>

              <div
                style={{
                  display: "flex",
                  gap: 10,
                  marginBottom: 24,
                }}
              >
                <input
                  value={newField}
                  onChange={(e) => setNewField(e.target.value)}
                  placeholder="Example: Leadership"
                  style={{
                    flex: 1,
                    padding: 12,
                    borderRadius: 10,
                    border: "1px solid #CBD5E1",
                  }}
                />

                <button
                  onClick={addCustomField}
                  style={{
                    background: MAROON,
                    color: "#fff",
                    border: "none",
                    padding: "12px 18px",
                    borderRadius: 10,
                    cursor: "pointer",
                  }}
                >
                  Add Field
                </button>
              </div>

              <div
                style={{
                  marginBottom: 20,
                }}
              >
                <label
                  style={{
                    display: "block",
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  Recommendation
                </label>

                <select
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value)}
                  style={{
                    width: "100%",
                    padding: 12,
                    borderRadius: 10,
                    border: "1px solid #CBD5E1",
                  }}
                >
                  <option>Strong Hire</option>
                  <option>Hire</option>
                  <option>Hold</option>
                  <option>Reject</option>
                </select>
              </div>

              <div
                style={{
                  marginBottom: 24,
                }}
              >
                <label
                  style={{
                    display: "block",
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  Interview Notes
                </label>

                <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={6}
                  style={{
                    width: "100%",
                    padding: 12,
                    borderRadius: 10,
                    border: "1px solid #CBD5E1",
                  }}
                  placeholder="Enter detailed feedback..."
                />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                }}
              >
                <button
                  onClick={() => setSelectedInterview(null)}
                  style={{
                    padding: "12px 18px",
                    borderRadius: 10,
                    border: "1px solid #CBD5E1",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>

                <button
                  onClick={handleSubmit}
                  style={{
                    background: MAROON,
                    color: "#fff",
                    border: "none",
                    padding: "12px 18px",
                    borderRadius: 10,
                    cursor: "pointer",
                    fontWeight: 700,
                  }}
                >
                  Submit Evaluation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}