import React, { useState } from "react";
import { T } from "../theme";
import { statusVariant } from "../theme";
import { useBreakpoint } from "../hooks";
import { Card, SectionTitle, Table, Mono, Badge, Btn, Modal, ModalHeader, FormField, Select, Input } from "../components/ui";
import { OFFERS, JOB_APPLICATIONS, GENERAL_APPLICATIONS } from "../data";
import { SALARY_OPTIONS } from "../data";

export default function OfferManagement() {
  const bp = useBreakpoint();
  const isMobile = bp === "mobile";

  const [offers, setOffers] = useState(OFFERS);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [viewOffer, setViewOffer] = useState<any>(null);

  const [form, setForm] = useState({
    candidate: "",
    role: "",
    ctc: "",
    joining: "",
    expiry: "",
  });

  const statusColors: Record<string, string> = {
    Draft: T.inkFaint,
    Sent: T.blue,
    Accepted: T.green,
    Rejected: T.red,
    Expired: T.amber,
  };

  const counts: Record<string, number> = ["Draft", "Sent", "Accepted", "Rejected", "Expired"].reduce((acc, s) => {
    acc[s] = offers.filter((o) => o.status === s).length;
    return acc;
  }, {} as Record<string, number>);

  const ALL_APPS = [...JOB_APPLICATIONS, ...GENERAL_APPLICATIONS.map((a) => ({ ...a, role: a.preferredRole }))];
  const selectedCandidates = [...new Set(ALL_APPS.map((a) => a.name))].map((n) => ({ value: n, label: n }));
  const selectedRoles = [...new Set(ALL_APPS.map((a) => a.role).filter(Boolean))].map((r) => ({ value: r, label: r }));

  const generateOffer = () => {
    if (!form.candidate || !form.role || !form.ctc) {
      alert("Please fill all required fields.");
      return;
    }
    const newOffer = {
      id: `OFR-${Date.now()}`,
      candidate: form.candidate,
      role: form.role,
      ctc: form.ctc + "/mo",
      issued: new Date().toISOString().split("T")[0],
      expiry: form.expiry || "TBD",
      status: "Sent",
    };
    setOffers((prev) => [...prev, newOffer]);
    setShowGenerateModal(false);
    setForm({ candidate: "", role: "", ctc: "", joining: "", expiry: "" });
  };

  return (
    <div>
      <SectionTitle
        title="Offer Management"
        sub="Generate, send, and track offer letters end-to-end"
        action={<Btn label="+ Generate Offer" onClick={() => setShowGenerateModal(true)} />}
      />

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(3,1fr)" : "repeat(5,1fr)", gap: 10, marginBottom: 18 }}>
        {Object.entries(counts).map(([s, n]) => (
          <Card key={s} style={{ padding: "12px 14px", textAlign: "center", borderTop: `3px solid ${statusColors[s]}` }}>
            <div style={{ fontSize: isMobile ? 22 : 26, fontWeight: 900, color: statusColors[s] }}>{n}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: T.inkMid, marginTop: 4 }}>{s}</div>
          </Card>
        ))}
      </div>

      <Card>
        <Table
          cols={["Offer ID", "Candidate", "Role", "CTC", "Issued", "Expiry", "Status", "Actions"]}
          rows={offers.map((o) => [
            <Mono v={o.id} />,
            <strong style={{ color: T.ink }}>{o.candidate}</strong>,
            o.role,
            <span style={{ fontWeight: 700, color: T.tealDark }}>{o.ctc}</span>,
            o.issued,
            o.expiry,
            <Badge label={o.status} variant={statusVariant(o.status)} />,
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => setViewOffer(o)}
                style={{ border: "none", background: T.blueLight, color: T.blue, borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontWeight: 700, fontSize: 12 }}
              >
                View Letter
              </button>
              {o.status === "Sent" && (
                <button
                  onClick={() => setOffers((prev) => prev.map((item) => item.id === o.id ? { ...item, status: "Accepted" } : item))}
                  style={{ border: "none", background: T.greenLight, color: T.green, borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontWeight: 700, fontSize: 12 }}
                >
                  Mark Accepted
                </button>
              )}
            </div>,
          ])}
        />
      </Card>

      {/* Generate Offer Modal */}
      <Modal open={showGenerateModal} onClose={() => setShowGenerateModal(false)} maxWidth={520}>
        <ModalHeader title="Generate Offer Letter" onClose={() => setShowGenerateModal(false)} />
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 14, marginBottom: 14 }}>
          <FormField label="Candidate" required>
            <Select value={form.candidate} onChange={(e) => setForm((p) => ({ ...p, candidate: e.target.value }))} options={selectedCandidates} placeholder="Select candidate…" />
          </FormField>
          <FormField label="Role" required>
            <Select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} options={selectedRoles} placeholder="Select role…" />
          </FormField>
          <FormField label="CTC (Monthly)" required>
            <Select value={form.ctc} onChange={(e) => setForm((p) => ({ ...p, ctc: e.target.value }))} options={SALARY_OPTIONS} placeholder="Select salary…" />
          </FormField>
          <FormField label="Offer Expiry Date">
            <Input type="date" value={form.expiry} onChange={(e) => setForm((p) => ({ ...p, expiry: e.target.value }))} />
          </FormField>
          <FormField label="Expected Joining Date">
            <Input type="date" value={form.joining} onChange={(e) => setForm((p) => ({ ...p, joining: e.target.value }))} />
          </FormField>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Btn label="Generate & Send" onClick={generateOffer} />
          <Btn label="Cancel" variant="ghost" onClick={() => setShowGenerateModal(false)} />
        </div>
      </Modal>

      {/* View Offer Letter Modal */}
      <Modal open={!!viewOffer} onClose={() => setViewOffer(null)} maxWidth={560}>
        {viewOffer && (
          <>
            <ModalHeader title="Offer Letter Preview" onClose={() => setViewOffer(null)} />
            <div style={{ background: T.canvas, border: `1px solid ${T.border}`, borderRadius: 10, padding: 24, marginBottom: 20 }}>
              <div style={{ textAlign: "center", marginBottom: 20 }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: T.blue }}>South Point School</div>
                <div style={{ fontSize: 12, color: T.inkLight, marginTop: 2 }}>Offer of Employment</div>
              </div>
              <div style={{ fontSize: 13, color: T.inkMid, lineHeight: 1.8 }}>
                <p>Dear <strong>{viewOffer.candidate}</strong>,</p>
                <p>
                  We are pleased to offer you the position of <strong>{viewOffer.role}</strong> at South Point School.
                  The monthly compensation for this role is <strong style={{ color: T.tealDark }}>{viewOffer.ctc}</strong>.
                </p>
                <p>This offer is valid until <strong>{viewOffer.expiry}</strong>. Please confirm your acceptance by the deadline.</p>
                <p style={{ marginTop: 16 }}>Warm regards,<br /><strong>HR Department</strong><br />South Point School</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <Btn label="Download PDF" variant="outline" onClick={() => alert("PDF download would be implemented here.")} />
              <Btn label="Close" variant="ghost" onClick={() => setViewOffer(null)} />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
