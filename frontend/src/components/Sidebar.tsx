interface SidebarProps {
  selectedTool: string;
  onSelect: (tool: string) => void;
}

function Sidebar({ selectedTool, onSelect }: SidebarProps) {

  const items = [
    { label: "Weight (kg → lb)", value: "kg_to_lb" },
    { label: "Weight (lb → kg)", value: "lb_to_kg" },
    { label: "Length (m → ft)", value: "meters_to_feet" },
    { label: "Length (ft → m)", value: "feet_to_meters" },
    { label: "Temp (F → C)", value: "f_to_c" },
    { label: "Temp (C → F)", value: "c_to_f" },
    { label: "Volume (L → gal)", value: "liters_to_gallons" },
    { label: "Volume (gal → L)", value: "gallons_to_liters" },
  ];

  return (
    <div
      style={{
        width: "220px",
        padding: "20px",
        backgroundColor: "#f2f2f2",
        height: "100vh",
      }}
    >
      <h3>Quick Tools</h3>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {items.map((item) => (
          <li
            key={item.value}
            onClick={() => onSelect(item.value)}
            style={{
              padding: "8px",
              marginBottom: "5px",
              cursor: "pointer",
              borderRadius: "5px",
              backgroundColor:
                selectedTool === item.value ? "#d1e7ff" : "transparent",
              fontWeight:
                selectedTool === item.value ? "bold" : "normal",
            }}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Sidebar;