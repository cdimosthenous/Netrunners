// Saves player name in cookies, shows welcome

function showPlayer() {

    let name = getCookie("playerName");

    // Get the welcome and form elements

    let welcome = document.getElementById("welcome");
    let form = document.getElementById("nameForm");

    // Check if a name is already saved

    if (name !== "") {
        // Welcome the player by name
        welcome.textContent = "Welcome back, " + name + "!";
        form.style.display = "none";

        document.getElementById("changeName").style.display = "inline-block";
    } else {

        // Ask for a name if none saved
        welcome.textContent = "Enter your name to get started.";
        form.style.display = "block";
        document.getElementById("changeName").style.display = "none";
    }
}

// Saves the entered name

function saveName() {
    let name = document.getElementById("playerName").value.trim();

    // Do not allow an empty name
    if (name === "") {
        document.getElementById("welcome").textContent = "Please type a name first.";
        return;
    }

    setCookie("playerName", name, 60); // Save for 60 days

    showPlayer();
}

// Lets the player change their name

function changeName() {

    deleteCookie("playerName");
    document.getElementById("playerName").value = "";

    // Show the name form again

    showPlayer();
}

// Run when the page loads
showPlayer();