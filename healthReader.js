const fs = require("fs").promises;

async function healthReader(filePath) {
    try {
        // Use the async await pattern to read the file asynchronously
        const data = await fs.readFile(filePath, "utf8");

        if (!data || data.trim().length === 0) {
            throw new Error("File is empty");
        }

        let json;
        try {
            json = JSON.parse(data);
        } catch (parseErr) {
            throw new Error("Invalid JSON format");
        }

        // Validate expected structure
        if (!json.metrics || !Array.isArray(json.metrics)) {
            throw new Error("JSON missing 'metrics' array");
        }

        // Count entries
        const totalEntries = json.metrics.length;
        return totalEntries;

    } catch (err) {
        console.error("Error reading health metrics:", err.message);
        return 0; // Safe fallback
    }
}

module.exports = healthReader;

