import { useState } from "react";
import Sidebar from "./components/Sidebar";
import ChatBox from "./components/ChatBox";

function App() {
  const [selectedTool, setSelectedTool] = useState("kg_to_lb");

  return (
    <div style={{ display: "flex" }}>
      <Sidebar
        selectedTool={selectedTool}
        onSelect={setSelectedTool}
      />
      <ChatBox selectedTool={selectedTool} />
    </div>
  );
}

export default App;