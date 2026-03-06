import { useState, useEffect } from "react";
import { convert } from "../services/api";
import type { ConvertResponse } from "../types/types";

interface ChatBoxProps {
  selectedTool: string;
}

function ChatBox({ selectedTool }: ChatBoxProps) {
  const [number, setNumber] = useState("");
  const [result, setResult] = useState<ConvertResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setResult(null);
    setNumber("");
  }, [selectedTool]);

  const getUnits = () => {
    switch (selectedTool) {
      case "kg_to_lb":
        return { fromLabel: "Kilograms (kg)", toLabel: "Pounds (lb)", fromShort: "kg" };
      case "lb_to_kg":
        return { fromLabel: "Pounds (lb)", toLabel: "Kilograms (kg)", fromShort: "lb" };
      case "meters_to_feet":
        return { fromLabel: "Meters (m)", toLabel: "Feet (ft)", fromShort: "m" };
      case "feet_to_meters":
        return { fromLabel: "Feet (ft)", toLabel: "Meters (m)", fromShort: "ft" };
      case "f_to_c":
        return { fromLabel: "Fahrenheit (°F)", toLabel: "Celsius (°C)", fromShort: "°F" };
      case "c_to_f":
        return { fromLabel: "Celsius (°C)", toLabel: "Fahrenheit (°F)", fromShort: "°C" };
      case "liters_to_gallons":
        return { fromLabel: "Liters (L)", toLabel: "Gallons (gal)", fromShort: "L" };
      case "gallons_to_liters":
        return { fromLabel: "Gallons (gal)", toLabel: "Liters (L)", fromShort: "gal" };
      default:
        return { fromLabel: "Value", toLabel: "Result", fromShort: "" };
    }
  };

  const buildPrompt = (value: string) => {
    switch (selectedTool) {
      case "kg_to_lb":
        return `Convert ${value} kg to lb`;
      case "lb_to_kg":
        return `Convert ${value} lb to kg`;
      case "meters_to_feet":
        return `Convert ${value} meters to feet`;
      case "feet_to_meters":
        return `Convert ${value} feet to meters`;
      case "f_to_c":
        return `Convert ${value} F to C`;
      case "c_to_f":
        return `Convert ${value} C to F`;
      case "liters_to_gallons":
        return `Convert ${value} liters to gallons`;
      case "gallons_to_liters":
        return `Convert ${value} gallons to liters`;
      default:
        return "";
    }
  };

  const handleConvert = async () => {
    if (!number) return;

    try {
      setLoading(true);
      const prompt = buildPrompt(number);
      const data = await convert(prompt, selectedTool);
      setResult(data);
    } catch {
      alert("Backend error");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const units = getUnits();

  return (
    <div style={{ padding: "42px 52px", width: "100%" }}>
      <h1 style={{ margin: 0, fontSize: 56, letterSpacing: -1 }}>
        MINI-Converter
      </h1>

      <div
        style={{
          maxWidth: 760,
          marginTop: 30,
          padding: "26px 28px",
          borderRadius: 12,
          border: "1px solid #e6e6e6",
          background: "#ffffff",
        }}
      >
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 14, color: "#667" }}>Selected conversion</div>
          <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
            {units.fromLabel} → {units.toLabel}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <input
            type="number"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder={`Enter value (${units.fromShort})`}
            style={{
              padding: "12px 14px",
              width: 260,
              borderRadius: 10,
              border: "1px solid #d0d0d0",
              fontSize: 15,
              outline: "none",
            }}
          />

          <button
            onClick={handleConvert}
            disabled={loading || number === ""}
            style={{
              padding: "12px 18px",
              borderRadius: 10,
              border: "1px solid #ddd",
              background: "#f4f4f4",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {loading ? "Converting..." : "Convert"}
          </button>
        </div>

        {result?.result?.ok && (
          <div
            style={{
              marginTop: 22,
              padding: "14px 18px",
              borderRadius: 12,
              background: "#f3f7ff",
              border: "1px solid #d7e6ff",
              fontSize: 18,
              fontWeight: 800,
              display: "inline-block",
            }}
          >
            Result: {result.result.value} {result.result.unit}
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatBox;