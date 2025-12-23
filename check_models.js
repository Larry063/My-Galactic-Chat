const https = require('https');

const API_KEY = "AIzaSyBGJ8e9WQse-NlKKRkKh1HwC2aTBjsE-xY";
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            if (json.error) {
                console.error("API Error:", json.error.message);
            } else {
                console.log("AVAILABLE MODELS:");
                json.models.forEach(m => {
                    if (m.name.includes("flash")) console.log(`- ${m.name.replace('models/', '')}`);
                });
                console.log("\nALL MODELS:");
                json.models.forEach(m => console.log(m.name.replace('models/', '')));
            }
        } catch (e) {
            console.error("Parse Error:", e.message, data);
        }
    });
}).on("error", (err) => {
    console.error("Network Error:", err.message);
});
