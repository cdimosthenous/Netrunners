const API_BASE = "https://codecyprus.org/th/api";
const APP_NAME = "Netrunners-TreasureHuntApp";

let questionType = "";

// Stores the timer used for automatic location updates

let locationInterval = null;

let startTime = null;

let formattedTime = "";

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

function stopLocationUpdates()
{
    clearInterval(locationInterval);
    locationInterval = null;
}

function getPlayerName() {
    let name = (typeof getCookie === "function") ? getCookie("playerName") : "";
    return name || "Netrunners";
}


// Shows a short message to the player on the page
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

    // Here we request the list of treasure hunts from the API
    fetch(`${API_BASE}/list`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            let treasureHuntsArray = data.treasureHunts;
            challengesList.innerHTML = "";

            // Loop through all treasure hunts and create a list item for each one

            for (let i = 0; i < treasureHuntsArray.length; i++) {
                let currentHunt = treasureHuntsArray[i];

                let listItem = document.createElement("li");
                let huntName = document.createElement("span");
                huntName.textContent = currentHunt.name;

                let button = document.createElement("button");
                button.type = "button";
                button.className = "button";

                // Hunts that have not started yet are shown but cannot be played

                if (currentHunt.startsOn > Date.now()) {
                    button.textContent = "Starting soon";
                    button.disabled = true;
                } else {
                    button.textContent = "Play now";
                    button.addEventListener("click", function () {
                        startChallenge(currentHunt.uuid);
                    });
                }

                // Add the hunt name and button to the displayed list
                listItem.appendChild(huntName);
                listItem.appendChild(button);
                challengesList.appendChild(listItem);
            }
        })
        .catch(error => console.log("Error getting challenges: " + error));
}

getChallenges();

// Starts the selwcted treasure hunt

function startChallenge(currentHuntUuid) {
    if (!currentHuntUuid) {
        console.log("No treasure hunt selected");
        return;
    }

    // Sends the player/application name and selected hunt ID to the API

    fetch(`${API_BASE}/start?player=${getPlayerName()}&app=${APP_NAME}&treasure-hunt-id=${currentHuntUuid}`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            if (data.status === "OK") {
                const sessionID = data.session;
                console.log("Session ID: " + sessionID);
                startTime = Date.now();

                if (typeof saveSessionId === "function") {
                    saveSessionId(sessionID);
                }

                // Hide the hunt selection and name form, and display the game

                document.getElementById("huntsSection").style.display = "none";
                document.getElementById("gameSection").style.display = "block";
                document.getElementById("nameForm").style.display = "none";
                document.getElementById("changeName").style.display = "none";

                // Start location tracking and retrieve the first question

                startLocationUpdates(sessionID);
                getQuestion(sessionID);
            } else {
                alert("Could not start: " + data.errorMessages);
            }
        })
        .catch(error => console.log("Error starting challenge: " + error));
}


// If the cookie has a session and the player is still in a hunt it has to go back to it.
if (getSessionId() !== "") {
    document.getElementById("huntsSection").style.display = "none";
    document.getElementById("gameSection").style.display = "block";
    document.getElementById("nameForm").style.display = "none";
    document.getElementById("changeName").style.display = "none";

    startLocationUpdates(getSessionId());
    getQuestion(getSessionId());
}

// Fetches the current question, builds the answer inputs and the skip button.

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

            // Update the player's displayed score.
            getScore(sessionID);

            if (data.completed) {
                clearSessionId();
                stopLocationUpdates();

                // Restore the name form and remive the question and answer inputs

                document.getElementById("nameForm").style.display = "block";
                document.getElementById("changeName").style.display = "inline-block";
                let endTime = Date.now();
                let elapsedSeconds = Math.floor((endTime - startTime) / 1000);
                let minutes = Math.floor(elapsedSeconds / 60);
                let seconds = elapsedSeconds % 60;
                if(seconds < 10)
                {
                    seconds = "0" + seconds;
                }
                formattedTime = minutes + ":" + seconds;
                showMessage("Treasure Hunt completed! Time: " + formattedTime);
                document.getElementById("questionText").textContent = "";
                document.getElementById("answerArea").innerHTML = "";
                document.getElementById("submitButton").style.display = "none";

                // Display the leaderboard after completing the hunt.
                getLeaderboard(sessionID);
                return;
            }

            // Here we enable answer submission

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

            // Generate the appropriate answer input based on the question type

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

function challengeQuestions(sessionID) {
    getQuestion(sessionID);
}

// Allows the player to skip the current question

function questionSkip(sessionID) {

    // Ask the player to confirm before skipping

    let confirmSkip = confirm("Are you sure you want to skip this question?");
    if(!confirmSkip)
    {
        return;
    }

    // Send a skip request to the API

    fetch(`${API_BASE}/skip?session=${sessionID}`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            // Retrieves the next question if the skip was successfull.
            if (data.status === "OK") {
                showMessage("Skipped. " + data.message);
                getQuestion(sessionID);
            } else {
                showMessage("Could not skip: " + data.errorMessages);
            }
        })
        .catch(error => console.log("Error skipping question: " + error));
}


// Retrieves and submits the players answer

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

    // Prevents the player from submitting an empty answer!

    if (answer === "") {
        showMessage("Please enter an answer");
        return;
    }

    fetch(`${API_BASE}/answer?session=${sessionID}&answer=${answer}`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            if (data.status !== "OK") {
                showMessage("Error: " + data.errorMessages);
                return;
            }

            showMessage(data.message);

            // Moves to the next question if correct.

            if (data.correct) {
                getQuestion(sessionID);
            } else {
                getScore(sessionID);
            }
        })
        .catch(error => console.log("Error submitting answer: " + error));
}


// Retrieves the players current geographical location and sends it to the API

function updateLocation(sessionID)
{

    if (!navigator.geolocation)
    {
        console.log("Geolocation is not supported.");
        return;
    }

    // Here we request the players current position.

    navigator.geolocation.getCurrentPosition(
        function (position)
        {
            // Extract the latitude and longitude from the players position!

            let latitude = position.coords.latitude;
            let longitude = position.coords.longitude;

            // Send the players coordinates and session ID to the API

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

            // Catch errors when retrieving the player's location
            console.log("Could not get location: " + error.message);
        }
    );
}

function getScore(sessionID) {
    fetch(`${API_BASE}/score?session=${sessionID}`)
        .then(response => response.json())
        .then(data => {
            console.log(data);

            // Update the score displayed on the page if the request was successful

            if (data.status === "OK") {
                let score = document.getElementById("score");
                if (score) {
                    score.textContent = "Score: " + data.score;
                }
            }
        })
        .catch(error => console.log("Error getting score: " + error));
}

function getLeaderboard(sessionID) {
    fetch(`${API_BASE}/leaderboard?session=${sessionID}&sorted&limit=10`)
        .then(response => response.json())
        .then(data => {
            console.log(data);
            let leaderboardList = document.getElementById("leaderboardList");

            if (data.status === "OK" && leaderboardList) {

                // Clear the existing leaderboard before displaying updated results

                leaderboardList.innerHTML = "";

                // Loop through each player in the leaderboard

                for (let i = 0; i < data.leaderboard.length; i++) {

                    let name = data.leaderboard[i].player.replaceAll("<", "&lt;");
                    let score = data.leaderboard[i].score;

                    let time = "Not finished";
                    if(name === getPlayerName())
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

                // Maks the leaderboard section visible to the player

                document.getElementById("leaderboardSection").style.display = "block";
            }
        })
        .catch(error => console.log("Error getting leaderboard: " + error));
}
