"use client";

import { useState, useEffect } from "react";


type Subject = {
  id: string;
  name: string;
  notes: string;
  summary?: string;
};


export default function Home() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);


  // 2️⃣ LOAD FROM LOCALSTORAGE
  useEffect(() => {
    const saved = localStorage.getItem("opennote-subjects");
    if (saved) {
      setSubjects(JSON.parse(saved));
    }
  }, []);

  // 3️⃣ SAVE TO LOCALSTORAGE
  useEffect(() => {
    localStorage.setItem(
      "opennote-subjects",
      JSON.stringify(subjects)
    );
  }, [subjects]);

  // 4️⃣ DERIVED STATE
  const activeSubject = subjects.find(
    (s) => s.id === activeId
  );
  function addSubject() {
    const name = prompt("Enter subject name");
    if (!name) return;

    setSubjects(prev => [
      ...prev,
      { id: crypto.randomUUID(), name, notes: "" }
    ]);
  }

  function updateNotes(value: string) {
    setSubjects(prev =>
      prev.map(s =>
        s.id === activeId ? { ...s, notes: value } : s
      )
    );
  }
  async function summarizeNotes() {
  if (!activeSubject || !activeSubject.notes) return;

  setLoading(true);

  try {
    const res = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        notes: activeSubject.notes,
      }),
    });

    const data = await res.json();

    setSubjects((prev) =>
      prev.map((s) =>
        s.id === activeSubject.id
          ? { ...s, summary: data.summary }
          : s
      )
    );
  } catch (e) {
    alert("Could not generate summary.");
  }

  setLoading(false);
}


  return (
    <main style={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: "260px",
          padding: "1.5rem",
          borderRight: "1px solid #eee",
          background: "#faf7f2",
        }}
      >
        <h3 style={{ marginBottom: "1rem" }}>Subjects</h3>

        {subjects.map(subject => (
          <div
            key={subject.id}
            onClick={() => setActiveId(subject.id)}
            style={{
              padding: "0.6rem",
              marginBottom: "0.4rem",
              borderRadius: "6px",
              cursor: "pointer",
              background:
                subject.id === activeId ? "#e6dccb" : "transparent",
            }}
          >
            {subject.name}
          </div>
        ))}

        <button
          onClick={addSubject}
          style={{
            marginTop: "1rem",
            width: "100%",
            padding: "0.6rem",
            borderRadius: "6px",
            border: "none",
            background: "#c8ad7f",
            cursor: "pointer",
          }}
        >
          + New Subject
        </button>
      </aside>

      {/* Main editor */}
      <section style={{ flex: 1, padding: "2rem" }}>
        {!activeSubject && (
          <p>Select a subject to start writing notes.</p>
        )}

        {activeSubject && (
          <>
          <button
  onClick={summarizeNotes}
  disabled={loading}
  style={{
    marginTop: "1rem",
    padding: "0.6rem 1.2rem",
    borderRadius: "6px",
    border: "none",
    background: "#c8ad7f",
    cursor: "pointer",
  }}
>
  {loading ? "Summarizing..." : "Summarize Notes"}
</button>
{activeSubject.summary && (
  <div
    style={{
      marginTop: "1.5rem",
      padding: "1rem",
      background: "#f5f0e6",
      borderRadius: "8px",
    }}
  >
    <strong>Summary</strong>
    <p style={{ marginTop: "0.5rem", lineHeight: "1.6" }}>
      {activeSubject.summary}
    </p>
  </div>
)}

            <h2 style={{ marginBottom: "1rem" }}>
              {activeSubject.name}
            </h2>

            <textarea
              placeholder="Write your notes here..."
              value={activeSubject.notes}
              onChange={(e) => updateNotes(e.target.value)}
              style={{
                width: "100%",
                height: "70vh",
                padding: "1rem",
                fontSize: "1rem",
                lineHeight: "1.6",
              }}
            />
          </>
        )}
      </section>
    </main>
  );
}
