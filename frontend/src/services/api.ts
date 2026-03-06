export async function convert(text: string, tool: string) {
  const response = await fetch("http://localhost:8000/convert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      tool,
      model: "gemma3:4b",
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    // Pass backend validation errors up to the UI
    throw new Error(JSON.stringify(data));
  }

  return data;
}