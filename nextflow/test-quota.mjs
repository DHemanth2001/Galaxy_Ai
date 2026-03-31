const apiKey = "AIzaSyBgMyW2u10SPPvq2Q-N4HOMXTRuS5n0weI";
const model = "gemini-2.0-flash";
const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    contents: [{ role: "user", parts: [{ text: "Hello" }] }]
  })
}).then(r => r.json()).then(console.log).catch(console.error);
