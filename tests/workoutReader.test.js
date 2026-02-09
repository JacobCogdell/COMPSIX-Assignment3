const workoutReader = require("../workoutReader");

// I am trying to ramp up my jest testing skills and this seemed like a good project to 
// work on extending them.  In the past, I would have just tested using real files and a real file system, 
// but I wanted to try some more advanced techniques.  This one was important to me because I work on both a 
// mac and a windows pc and dealing with file paths and file system differences is something that has bugged me.  
// My dad is a professional developer and he taught me what mocking was and gave me enough to get started.
// This is definitely yellow light territory.  I get the idea of mocking the file system, but I do not think I could do it from scrath yet.

jest.mock("fs", () => {
    const actual = jest.requireActual("fs");
    return {
        ...actual,
        createReadStream: jest.fn()
    };
});

jest.mock("csv-parser", () => jest.fn(() => "CSV_PARSER_STREAM"));

const fs = require("fs");

describe("workoutReader", () => {
    let mockOn;
    let mockPipe;
    let mockStream;

    beforeEach(() => {
        fs.existsSync = jest.fn(() => true);

        mockOn = jest.fn();
        mockPipe = jest.fn(() => mockStream);

        mockStream = {
            on: mockOn,
            pipe: mockPipe
        };

        fs.createReadStream.mockReturnValue(mockStream);

        mockOn.mockImplementation(() => mockStream);
    });

    test("Counts Total Workouts and Minutes", async () => {
        const rows = [
            { duration: "30" },
            { duration: "45" },
            { duration: "20" }
        ];

        // Simulate csv-parser emitting rows
        mockOn.mockImplementation((event, handler) => {
            if (event === "data") {
                rows.forEach(r => handler(r));
            }
            if (event === "end") {
                handler();
            }
            return mockStream;
        });

        const result = await workoutReader("workouts.csv");

        expect(result.totalWorkouts).toBe(3);
        expect(result.totalMinutes).toBe(95);
    });

    test("Missing CSV File", async () => {
        fs.existsSync.mockReturnValue(false);

        const result = await workoutReader("missing.csv");

        expect(result.totalWorkouts).toBe(0);
        expect(result.totalMinutes).toBe(0);
    });

    test("Invalid Rows in CSV File", async () => {
        const rows = [
            { duration: "30" },
            { duration: "not-a-number" },
            { duration: "15" }
        ];

        mockOn.mockImplementation((event, handler) => {
            if (event === "data") {
                rows.forEach(r => handler(r));
            }
            if (event === "end") {
                handler();
            }
            return mockStream;
        });

        const result = await workoutReader("workouts.csv");

        expect(result.totalWorkouts).toBe(3);
        expect(result.totalMinutes).toBe(45);
    });

    test("Parser Error Handling", async () => {
        mockOn.mockImplementation((event, handler) => {
            if (event === "error") {
                handler(new Error("Parse error"));
            }
            return mockStream;
        });

        const result = await workoutReader("workouts.csv");

        expect(result.totalWorkouts).toBe(0);
        expect(result.totalMinutes).toBe(0);
    });
});