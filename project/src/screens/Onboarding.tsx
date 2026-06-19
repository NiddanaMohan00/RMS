import React, { useState } from "react";
import { T } from "../theme";
import { statusVariant } from "../theme";
import { useBreakpoint } from "../hooks";
import { Card, SectionTitle, Mono, Badge, Btn, Modal, ModalHeader, FormField, Input, Select } from "../components/ui";
import { ONBOARDING, JOB_APPLICATIONS, GENERAL_APPLICATIONS } from "../data";

const TASK_KEYS = ["docs", "bgv", "empId", "it", "checklist"] as const;
const TASK_LABELS = ["Document Collection", "Background Verification", "Employee ID Generation", "IT Asset Request", "Joining Checklist"];

export default function Onboarding() {
  const bp = useBreakpoint();
  const isMobile = bp === "mobile";

  const [records, setRecords] = useState(
    ONBOARDING.map((o) => ({ ...o, tasks: { ...o.tasks } })),
  );
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", joining: "" });

  const ALL_APPS = [...JOB_APPLICATIONS, ...GENERAL_APPLICATIONS.map((a) => ({ ...a, role: a.preferredRole }))];
  const roleOptions = [...new Set(ALL_APPS.map((a) => a.role).filter(Boolean))].map((r) => ({ value: r, label: r }));
  const candidateOptions = [...new Set(ALL_APPS.filter((a) => a.status === "Selected").map((a) => a.name))].map((n) => ({ value: n, label: n }));

  const toggleTask = (id: string, taskKey: typeof TASK_KEYS[number]) => {
    setRecords((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updatedTasks = { ...r.tasks, [taskKey]: !r.tasks[taskKey] };
        const done = TASK_KEYS.filter((k) => updatedTasks[k]).length;
        const newStatus = done === TASK_KEYS.length ? "Completed" : done === 0 ? "Initiated" : "Documents Pending";
        return { ...r, tasks: updatedTasks, status: newStatus };
      }),
    );
  };

  const addRecord = () => {
    if (!form.name || !form.role || !form.joining) { alert("Please fill all required fields."); return; }
    const newRecord = {
      id: `ONB-${Date.now()}`,
      name: form.name,
      role: form.role,
      joining: form.joining,
      empId: "—",
      status: "Initiated",
      tasks: { docs: false, bgv: false, empId: false, it: false, checklist: false },
    };
    setRecords((prev) => [...prev, newRecord]);
    setShowAddModal(false);
    setForm({ name: "", role: "", joining: "" });
  };

  return (
    <div>
      <SectionTitle
        title="Onboarding"
        sub="Track every new joiner from offer acceptance to Day 1"
        action={<Btn label="+ Add Joiner" onClick={() => setShowAddModal(true)} />}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {records.map((o) => {
          const done = TASK_KEYS.filter((k) => o.tasks[k]).length;
          const pct = Math.round((done / TASK_KEYS.length) * 100);
          return (
            <Card key={o.id} style={{ padding: isMobile ? 16 : 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6, flexWrap: "wrap" }}>
                    <Mono v={o.id} />
                    <Badge label={o.status} variant={statusVariant(o.status)} />
                  </div>
                  <div style={{ fontSize: isMobile ? 15 : 17, fontWeight: 800, color: T.ink }}>{o.name}</div>
                  <div style={{ fontSize: 12, color: T.inkLight, marginTop: 3 }}>
                    {o.role} · Joining: <strong>{o.joining}</strong>
                    {o.empId !== "—" && <> · ID: <strong>{o.empId}</strong></>}
                  </div>
                </div>
                <div style={{ textAlign: "right", marginLeft: 12 }}>
                  <div style={{ fontSize: isMobile ? 24 : 28, fontWeight: 900, color: pct === 100 ? T.green : T.blue }}>{pct}%</div>
                  <div style={{ fontSize: 10, color: T.inkFaint }}>Complete</div>
                </div>
              </div>

              <div style={{ background: T.canvas, borderRadius: 99, height: 7, overflow: "hidden", marginBottom: 14 }}>
                <div
                  style={{
                    width: `${pct}%`, height: "100%", borderRadius: 99, transition: "width 0.6s",
                    background: pct === 100 ? T.green : `linear-gradient(90deg,${T.blue},${T.teal})`,
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {TASK_LABELS.map((t, i) => {
                  const isDone = o.tasks[TASK_KEYS[i]];
                  return (
                    <button
                      key={t}
                      onClick={() => toggleTask(o.id, TASK_KEYS[i])}
                      style={{
                        display: "flex", alignItems: "center", gap: 6, cursor: "pointer",
                        background: isDone ? T.greenLight : T.canvas,
                        border: `1.5px solid ${isDone ? "#A7F3D0" : T.border}`,
                        borderRadius: 8, padding: "6px 10px",
                      }}
                    >
                      <span style={{ color: isDone ? T.green : T.inkFaint, fontSize: 13 }}>{isDone ? "✓" : "○"}</span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: isDone ? T.green : T.inkMid }}>{t}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} maxWidth={480}>
        <ModalHeader title="Add New Joiner" onClose={() => setShowAddModal(false)} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 20 }}>
          <FormField label="Candidate Name" required>
            <Select value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} options={candidateOptions} placeholder="Select candidate…" />
          </FormField>
          <FormField label="Role" required>
            <Select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} options={roleOptions} placeholder="Select role…" />
          </FormField>
          <FormField label="Joining Date" required>
            <Input type="date" value={form.joining} onChange={(e) => setForm((p) => ({ ...p, joining: e.target.value }))} />
          </FormField>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Btn label="Add Joiner" onClick={addRecord} />
          <Btn label="Cancel" variant="ghost" onClick={() => setShowAddModal(false)} />
        </div>
      </Modal>
    </div>
  );
}
