const fs = require("fs");
const csv = require("csv-parser");

function workoutReader(filePath) {
    return new Promise((resolve) => {
        let totalWorkouts = 0;
        let totalMinutes = 0;

        // Check if file exists before attempting to read
        if (!fs.existsSync(filePath)) {
            console.error("Error: The workout file was not found.");
            return resolve({ totalWorkouts: 0, totalMinutes: 0 });
        }

        try {
            const stream = fs.createReadStream(filePath)
                .on("error", (err) => {
                    console.error("Error reading the CSV file:", err.message);
                    resolve({ totalWorkouts: 0, totalMinutes: 0 });
                })
                .pipe(csv())
                .on("data", (row) => {
                    try {
                        totalWorkouts++;

                        // Parse duration safely
                        const minutes = parseFloat(row.duration);
                        if (!isNaN(minutes)) {
                            totalMinutes += minutes;
                        }
                    } catch (rowErr) {
                        console.error("Skipping malformed row:", rowErr.message);
                    }
                })
                .on("end", () => {
                    resolve({ totalWorkouts, totalMinutes });
                })
                .on("error", (parseErr) => {
                    console.error("Error parsing CSV data:", parseErr.message);
                    resolve({ totalWorkouts: 0, totalMinutes: 0 });
                });

        } catch (err) {
            console.error("Unexpected error:", err.message);
            resolve({ totalWorkouts: 0, totalMinutes: 0 });
        }
    });
}

module.exports = workoutReader;

