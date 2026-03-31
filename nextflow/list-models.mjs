const apiKey = "AIzaSyBgMyW2u10SPPvq2Q-N4HOMXTRuS5n0weI";
fetch("https://generativelanguage.googleapis.com/v1beta/models?key=" + apiKey)
  .then(r => r.json())
  .then(data => {
     if (data.models) {
        console.log("AVAILABLE MODELS:");
        data.models.forEach(m => console.log(m.name));
     } else {
        console.dir(data, { depth: null });
     }
  })
  .catch(console.error);
