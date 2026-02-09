require('dotenv').config();

const workoutReader = require('./workoutReader');
const healthReader = require('./healthReader');

console.log("Welcome to your fitness dashboard:", process.env.USER_NAME);
console.log("Your weekly workout goal is:", process.env.WEEKLY_GOAL, "minutes");

(async () => {
    const count = await healthReader("\data\\health-metrics.json");
    console.log("Total health entries:", count);
})();

(async () => {
    const filePath = "\data\\workouts.csv";

    const result = await workoutReader(filePath);
    console.log("Total workouts:", result.totalWorkouts);
    console.log("Total workout minutes:", result.totalMinutes);
    if (result.totalMinutes >= parseInt(process.env.WEEKLY_GOAL)) {
        console.log("Congratulations! You've met your weekly workout goal!")} else {
        console.log("Keep going! You're on your way to meeting your weekly workout goal.");
    } 
})();

  