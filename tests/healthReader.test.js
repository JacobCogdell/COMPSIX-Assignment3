const fs = require("fs").promises;
const healthReader = require('../healthReader');

// I am trying to ramp up my jest testing skills and this seemed like a good project to 
// work on extending them.  In the past, I would have just tested using real files and a real file system, 
// but I wanted to try some more advanced techniques.  This one was important to me because I work on both a 
// mac and a windows pc and dealing with file paths and file system differences is something that has bugged me.  
// My dad is a professional developer and he taught me what mocking was and gave me enough to get started.
// This is definitely yellow light territory.  I get the idea of mocking the file system, but I do not think I could do it from scrath yet.

jest.mock("fs", () => ({
    promises: {
        readFile: jest.fn()
    }
}));

describe("healthReader", () => {

    test("Count Health Records", async () => {
        const mockJson = JSON.stringify({
            metrics: [
                { type: "sleep", duration: 7.5 },
                { type: "nutrition", calories: 2100 }
            ]
        });

        fs.readFile.mockResolvedValue(mockJson);

        const result = await healthReader("health-metrics.json");
        expect(result).toBe(2);
    });

    test("Empty File", async () => {
        fs.readFile.mockResolvedValue("");

        const result = await healthReader("health-metrics.json");
        expect(result).toBe(0);
    });

    test("Invalid JSON", async () => {
        fs.readFile.mockResolvedValue("{ invalid json");

        const result = await healthReader("health-metrics.json");
        expect(result).toBe(0);
    });

    test("Missing Metrics Array", async () => {
        const mockJson = JSON.stringify({
            user: "Alex"
        });

        fs.readFile.mockResolvedValue(mockJson);

        const result = await healthReader("health-metrics.json");
        expect(result).toBe(0);
    });

    test("File Not Found", async () => {
        fs.readFile.mockRejectedValue(new Error("File not found"));

        const result = await healthReader("health-metrics.json");
        expect(result).toBe(0);
    });

});