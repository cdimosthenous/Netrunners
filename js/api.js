// API address and app name
const API_BASE = "https://codecyprus.org/th/api";
const APP_NAME = "Netrunners-TreasureHuntApp";

// Type of the current question
let questionType = "";

// Timer for automatic location updates

let locationInterval = null;

// Time when the hunt started
let startTime = null;

// Final time shown to the player
let formattedTime = "";

// Stores the timer used for the countdown
let timerInterval = null;

// Turns seconds into minutes:seconds
function formatTime(totalSeconds)
{
    let minutes = Math.floor(totalSeconds / 60);
    let seconds = totalSeconds % 60;
    if(seconds < 10)
    {
        seconds = "0" + seconds;
    }
    return minutes + ":" + seconds;
}

// Starts the countdown and updates it every second
function startTimer(sessionID)
{
    clearInterval(timerInterval);

    timerInterval = setInterval(function ()
    {
        showTimeLeft(sessionID);
    }, 1000);

    showTimeLeft(sessionID);
}

// Shows time left, ends game at zero
function showTimeLeft(sessionID)
{
    let endTime = Number(getCookie("endTime"));
    let secondsLeft = Math.floor((endTime - Date.now()) / 1000);

    if(secondsLeft > 0)
    {
        document.getElementById("timer").textContent = "Time left: " + formatTime(secondsLeft);
        return;
    }

    stopTimer();
    stopLocationUpdates();
    clearSessionId();

    document.getElementById("timer").textContent = "Time is up!";
    document.getElementById("questionText").textContent = "";
    document.getElementById("answerArea").innerHTML = "";
    document.getElementById("submitButton").style.display = "none";
    document.getElementById("nameForm").style.display = "block";
    document.getElementById("changeName").style.display = "inline-block";

    getLeaderboard(sessionID);
}

// Stops the countdown
function stopTimer()
{
    clearInterval(timerInterval);
}

// Starts updating the player's location every 30 seconds
function startLocationUpdates(sessionID)
{
    if (!navigator.geolocation)
    {
        console.log("Geolocation is not supported.");
        return;
    }

    // Prevent multiple timers running simultaneously
    clearInterval(locationInterval);

    updateLocation(sessionID);

    // Updates location every 30 seconds
    locationInterval = setInterval(function ()
    {
        updateLocation(sessionID);
    }, 30000);
}

// Stops the location updates
function stopLocationUpdates()
{
    clearInterval(locationInterval);
    locationInterval = null;
}

// Gets the saved name, or a default one
function getPlayerName() {
    let name = (typeof getCookie === "function") ? getCookie("playerName") : "";
    return name || "Netrunners";
}


// Shows a short message on the page
function showMessage(text) {
    let message = document.getElementById("message");
    if (message) {
        message.textContent = text;
    }
}


// Retrieves and displays the available treasure hunts

function getChallenges() {
    let challengesList = document.getElementById("challengesList");
    if (!challengesList) {
        return;
    }

    // Request the list of treasure hunts
    fetch(`${API_BASE}/list`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            let treasureHuntsArray = data.treasureHunts;
            challengesList.innerHTML = "";

            // Make a list item for each hunt

            for (let i = 0; i < treasureHuntsArray.length; i++) {
                let currentHunt = treasureHuntsArray[i];

                let listItem = document.createElement("li");
                let huntName = document.createElement("span");
                huntName.textContent = currentHunt.name;

                let button = document.createElement("button");
                button.type = "button";
                button.className = "button";

                // Future hunts are shown but cannot be played

                if (currentHunt.startsOn > Date.now()) {
                    button.textContent = "Starting soon";
                    button.disabled = true;
                } else {
                    button.textContent = "Play now";
                    button.addEventListener("click", function () {
                        startChallenge(currentHunt.uuid, currentHunt.maxDuration);
                    });
                }

                // Add name and button to the list
                listItem.appendChild(huntName);
                listItem.appendChild(button);
                challengesList.appendChild(listItem);
            }
        })
        .catch(error => console.log("Error getting challenges: " + error));
}

// Load the hunt list when page opens
getChallenges();

// Starts the selected treasure hunt

function startChallenge(currentHuntUuid, maxDuration) {
    if (!currentHuntUuid) {
        console.log("No treasure hunt selected");
        return;
    }

    // Send player, app and hunt ID to API

    fetch(`${API_BASE}/start?player=${getPlayerName()}&app=${APP_NAME}&treasure-hunt-id=${currentHuntUuid}`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            if (data.status === "OK") {
                const sessionID = data.session;
                console.log("Session ID: " + sessionID);
                startTime = Date.now();

                // Save times in cookies to survive refresh
                setCookie("startTime", startTime, 1);
                setCookie("endTime", startTime + maxDuration, 1);

                if (typeof saveSessionId === "function") {
                    saveSessionId(sessionID);
                }

                // Hide hunt list and name form, show game

                document.getElementById("huntsSection").style.display = "none";
                document.getElementById("gameSection").style.display = "block";
                document.getElementById("nameForm").style.display = "none";
                document.getElementById("changeName").style.display = "none";

                // Start location, countdown and first question

                startLocationUpdates(sessionID);
                startTimer(sessionID);
                getQuestion(sessionID);
            } else {
                alert("Could not start: " + data.errorMessages);
            }
        })
        .catch(error => console.log("Error starting challenge: " + error));
}


// Return to the hunt if session cookie exists
if (getSessionId() !== "") {
    document.getElementById("huntsSection").style.display = "none";
    document.getElementById("gameSection").style.display = "block";
    document.getElementById("nameForm").style.display = "none";
    document.getElementById("changeName").style.display = "none";

    // Get saved start time and continue countdown
    startTime = Number(getCookie("startTime"));

    startLocationUpdates(getSessionId());
    getQuestion(getSessionId());
    startTimer(getSessionId());
}

// Gets the question and builds answer inputs

function getQuestion(sessionID) {
    fetch(`${API_BASE}/question?session=${sessionID}`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            if (data.status !== "OK") {
                clearSessionId();
                showMessage(data.errorMessages + " Please refresh the page.");
                return;
            }

            // Update the displayed score
            getScore(sessionID);

            if (data.completed) {
                clearSessionId();
                stopLocationUpdates();
                stopTimer();

                // Show name form again after finishing

                document.getElementById("nameForm").style.display = "block";
                document.getElementById("changeName").style.display = "inline-block";
                let endTime = Date.now();
                let elapsedSeconds = Math.floor((endTime - startTime) / 1000);
                formattedTime = formatTime(elapsedSeconds);
                showMessage("Treasure Hunt completed! Time: " + formattedTime);
                document.getElementById("questionText").textContent = "";
                document.getElementById("answerArea").innerHTML = "";
                document.getElementById("submitButton").style.display = "none";

                // Show the leaderboard after finishing
                getLeaderboard(sessionID);
                return;
            }

            // Show the question and submit button

            document.getElementById("questionText").innerHTML = data.questionText;
            document.getElementById("submitButton").style.display = "inline-block";
            console.log("Question: " + data.questionText);
            console.log("Type: " + data.questionType);
            console.log("Can be skipped?: " + data.canBeSkipped);

            questionType = data.questionType;

            let answerArea = document.getElementById("answerArea");
            if (!answerArea) {
                return;
            }

            // Show inputs that match the question type

            if (questionType === "BOOLEAN") {
                answerArea.innerHTML =
                    `
                    <label class="option"><input type="radio" name="answer" value="true"> True</label>
                    <label class="option"><input type="radio" name="answer" value="false"> False</label>
                    `;
            } else if (questionType === "INTEGER") {
                answerArea.innerHTML = '<input type="number" id="answer">';
            } else if (questionType === "NUMERIC") {
                answerArea.innerHTML = '<input type="number" step="any" id="answer">';
            } else if (questionType === "MCQ") {
                answerArea.innerHTML =
                    `
                    <label class="option"><input type="radio" name="answer" value="A"> A</label>
                    <label class="option"><input type="radio" name="answer" value="B"> B</label>
                    <label class="option"><input type="radio" name="answer" value="C"> C</label>
                    <label class="option"><input type="radio" name="answer" value="D"> D</label>
                    `;
            } else {
                answerArea.innerHTML = '<input type="text" id="answer" placeholder="Type your answer">';
            }

            if (data.canBeSkipped === true) {
                let skipButton = document.createElement("button");
                skipButton.type = "button";
                skipButton.textContent = "Skip";
                skipButton.addEventListener("click", function () {
                    questionSkip(sessionID);
                });
                skipButton.className = "skip-button";
                answerArea.appendChild(skipButton);
            }
        })
        .catch(error => console.log("Error getting question: " + error));
}

// Another way to load the question
function challengeQuestions(sessionID) {
    getQuestion(sessionID);
}

// Lets the player skip the question

function questionSkip(sessionID) {

    // Ask the player to confirm first

    let confirmSkip = confirm("Are you sure you want to skip this question?");
    if(!confirmSkip)
    {
        return;
    }

    // Send the skip request

    fetch(`${API_BASE}/skip?session=${sessionID}`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            // Get next question if skip worked
            if (data.status === "OK") {
                showMessage("Skipped. " + data.message);
                getQuestion(sessionID);
            } else {
                showMessage("Could not skip: " + data.errorMessages);
            }
        })
        .catch(error => console.log("Error skipping question: " + error));
}


// Reads and submits the player's answer

function submitAnswer(sessionID) {
    let answer = "";

    if (questionType === "MCQ" || questionType === "BOOLEAN") {
        let answers = document.getElementsByName("answer");
        for (let i = 0; i < answers.length; i++) {
            if (answers[i].checked) {
                answer = answers[i].value;
            }
        }
    } else {

        let input = document.getElementById("answer");
        answer = input ? input.value.trim() : "";
    }

    // Do not allow an empty answer

    if (answer === "") {
        showMessage("Please enter an answer");
        return;
    }

    // Send the answer to the API
    fetch(`${API_BASE}/answer?session=${sessionID}&answer=${answer}`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            if (data.status !== "OK") {
                showMessage("Error: " + data.errorMessages);
                return;
            }

            showMessage(data.message);

            // Go to next question if correct

            if (data.correct) {
                getQuestion(sessionID);
            } else {
                getScore(sessionID);
            }
        })
        .catch(error => console.log("Error submitting answer: " + error));
}


// Gets the player's location and sends it

function updateLocation(sessionID)
{

    if (!navigator.geolocation)
    {
        console.log("Geolocation is not supported.");
        return;
    }

    // Ask for the current position

    navigator.geolocation.getCurrentPosition(
        function (position)
        {
            // Get latitude and longitude

            let latitude = position.coords.latitude;
            let longitude = position.coords.longitude;

            // Send location and session ID to API

            fetch(`${API_BASE}/location?session=${sessionID}&latitude=${latitude}&longitude=${longitude}`)
                .then(response => response.json())
                .then(data => {
                    console.log(data);

                    if (data.status === "OK") {
                        console.log("Location updated");
                        console.log("Message: " + data.message);
                    } else {
                        console.log("Location was not updated");
                    }
                })
                .catch(error => console.log("Error updating location: " + error));
        },
        function (error)
        {

            // Show error if location fails
            console.log("Could not get location: " + error.message);
        }
    );
}

// Gets and shows the current score
function getScore(sessionID) {
    fetch(`${API_BASE}/score?session=${sessionID}`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            // Show score if request worked

            if (data.status === "OK") {
                let score = document.getElementById("score");
                if (score) {
                    score.textContent = "Score: " + data.score;
                }
            }
        })
        .catch(error => console.log("Error getting score: " + error));
}

// Gets and shows the top 10 players
function getLeaderboard(sessionID) {
    fetch(`${API_BASE}/leaderboard?session=${sessionID}&sorted&limit=10`)
        .then(response => response.json())
        .then(data => {
            console.log(data);
            let leaderboardList = document.getElementById("leaderboardList");

            if (data.status === "OK" && leaderboardList) {

                // Clear the old leaderboard

                leaderboardList.innerHTML = "";

                // Loop through each player

                for (let i = 0; i < data.leaderboard.length; i++) {

                    let name = data.leaderboard[i].player.replaceAll("<", "&lt;");
                    let score = data.leaderboard[i].score;

                    let time = "Not finished";
                    if(data.leaderboard[i].player === getPlayerName() && formattedTime !== "")
                    {
                        time = formattedTime;
                    }
                    else if(data.leaderboard[i].completionTime > 0)
                    {
                        let finished = new Date(data.leaderboard[i].completionTime);
                        time = "Finished: " + finished.toLocaleString();
                    }

                    leaderboardList.innerHTML +=
                        `
                        <li>
                            <div>
                                <span class="leader-name">${name}</span>
                                <span class="leader-points">${score} points</span>
                                <span class="leader-time">${time}</span>
                            </div>
                        </li>
                        `;
                }

                // Show the leaderboard

                document.getElementById("leaderboardSection").style.display = "block";
            }
        })
        .catch(error => console.log("Error getting leaderboard: " + error));
}
