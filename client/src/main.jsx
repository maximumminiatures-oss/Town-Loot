import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import "./styles.css";

const API_BASE = "http://127.0.0.1:5050/api";
const palette = ["#0f766e", "#b45309", "#334155", "#7c3aed", "#be123c"];

const defaultForm = {
  name: "Lanternwick",
  population: 2400,
  wealth: "prosperous",
  danger: "contested",
  magic: "high",
  faction: "guild",
  event: "the moon market"
};

function App() {
  const [form, setForm] = useState(defaultForm);
  const [treasure, setTreasure] = useState(null);
  const [saved, setSaved] = useState([]);
  const [status, setStatus] = useState("Ready to appraise a settlement.");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSavedSettlements();
  }, []);

  const coinData = useMemo(() => {
    if (!treasure) return [];
    return Object.entries(treasure.coins).map(([name, value]) => ({
      name: name[0].toUpperCase() + name.slice(1),
      value
    }));
  }, [treasure]);

  async function loadSavedSettlements() {
    try {
      const response = await fetch(`${API_BASE}/settlements`);
      const data = await response.json();
      setSaved(data);
    } catch {
      setSaved([]);
    }
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "population" ? Number(value) : value
    }));
  }

  async function generateTreasure(event) {
    event.preventDefault();
    setLoading(true);
    setStatus("Rolling ledgers, weighing gems, and checking suspicious crates...");

    try {
      const response = await fetch(`${API_BASE}/settlements/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      setTreasure(data);
      setStatus(data.persisted ? "Generated and saved to MongoDB." : "Generated in mock mode. Start MongoDB to save results.");
      await loadSavedSettlements();
    } catch {
      setStatus("The API is not running yet. Start it with npm run server:dev.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">MERN learning project</p>
          <h1>Settlement Treasure Calculator</h1>
          <p>
            Generate a settlement economy, inspect the loot distribution, and turn imaginary market chaos into tidy dashboard data.
          </p>
        </div>
        <div className="status-panel">
          <span>API status</span>
          <strong>{status}</strong>
        </div>
      </section>

      <section className="workbench">
        <form className="control-panel" onSubmit={generateTreasure}>
          <h2>Settlement Inputs</h2>
          <label>
            Settlement Name
            <input name="name" value={form.name} onChange={updateField} />
          </label>
          <label>
            Population
            <input name="population" type="number" min="50" value={form.population} onChange={updateField} />
          </label>
          <label>
            Wealth Level
            <select name="wealth" value={form.wealth} onChange={updateField}>
              <option value="struggling">Struggling</option>
              <option value="modest">Modest</option>
              <option value="prosperous">Prosperous</option>
              <option value="opulent">Opulent</option>
            </select>
          </label>
          <label>
            Danger Level
            <select name="danger" value={form.danger} onChange={updateField}>
              <option value="safe">Safe</option>
              <option value="contested">Contested</option>
              <option value="dangerous">Dangerous</option>
              <option value="cursed">Cursed</option>
            </select>
          </label>
          <label>
            Magic Level
            <select name="magic" value={form.magic} onChange={updateField}>
              <option value="low">Low</option>
              <option value="common">Common</option>
              <option value="high">High</option>
              <option value="wild">Wild</option>
            </select>
          </label>
          <label>
            Primary Faction
            <select name="faction" value={form.faction} onChange={updateField}>
              <option value="guild">Merchant Guild</option>
              <option value="crown">The Crown</option>
              <option value="cult">Hidden Cult</option>
              <option value="rebels">Rebels</option>
              <option value="mages">Mage Circle</option>
            </select>
          </label>
          <label>
            Recent Event
            <input name="event" value={form.event} onChange={updateField} />
          </label>
          <button disabled={loading}>{loading ? "Generating..." : "Generate Treasure"}</button>
        </form>

        <section className="dashboard">
          {!treasure ? (
            <div className="empty-state">
              <h2>No settlement generated yet</h2>
              <p>Choose a few knobs, generate a treasure report, and the charts will light up here.</p>
            </div>
          ) : (
            <>
              <div className="dashboard-head">
                <div>
                  <p className="eyebrow">Treasure Report</p>
                  <h2>{treasure.name}</h2>
                </div>
                <div className="score">
                  <span>Total Value</span>
                  <strong>{treasure.totalValue.toLocaleString()} gp</strong>
                </div>
                <div className="score">
                  <span>Danger Score</span>
                  <strong>{treasure.dangerScore}</strong>
                </div>
              </div>

              <div className="chart-grid">
                <ChartCard title="Coin Breakdown">
                  <ResponsiveContainer width="100%" height={210}>
                    <BarChart data={coinData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#0f766e" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Loot Categories">
                  <ResponsiveContainer width="100%" height={210}>
                    <PieChart>
                      <Pie data={treasure.categories} dataKey="value" nameKey="name" outerRadius={78} label>
                        {treasure.categories.map((entry, index) => (
                          <Cell key={entry.name} fill={palette[index % palette.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <div className="details-grid">
                <section>
                  <h3>Suspicious Inventory</h3>
                  <ul className="item-list">
                    {treasure.items.slice(0, 6).map((item) => (
                      <li key={`${item.name}-${item.value}`}>
                        <strong>{item.name}</strong>
                        <span>{item.rarity} {item.category} from {item.source} | {item.value} gp</span>
                      </li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h3>Market Rumors</h3>
                  <ul className="rumor-list">
                    {treasure.rumors.map((rumor) => (
                      <li key={rumor}>{rumor}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </>
          )}
        </section>
      </section>

      <section className="saved-panel">
        <h2>Saved Settlements</h2>
        {saved.length === 0 ? (
          <p>No saved settlements yet. MongoDB saves will appear here.</p>
        ) : (
          <div className="saved-list">
            {saved.map((settlement) => (
              <button key={settlement._id} onClick={() => setTreasure(settlement)}>
                <strong>{settlement.name}</strong>
                <span>{settlement.totalValue.toLocaleString()} gp</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function ChartCard({ title, children }) {
  return (
    <section className="chart-card">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

createRoot(document.getElementById("root")).render(<App />);
