// Remembers the player's name using cookies and shows a welcome message.

function showPlayer() {

    let name = getCookie("playerName");

    // Get the welcome message and name elements

    let welcome = document.getElementById("welcome");
    let form = document.getElementById("nameForm");

    // Checks whether or not the player already has a saved name

    if (name !== "") {
        // Display a personalised welcome message which includes the name the player inputted
        welcome.textContent = "Welcome back, " + name + "!";
        form.style.display = "none";

        document.getElementById("changeName").style.display = "inline-block";
    } else {

        // This asks the player to enter their name if no saved name exists
        welcome.textContent = "Enter your name to get started.";
        form.style.display = "block";
        document.getElementById("changeName").style.display = "none";
    }
}

// Saves the players entered name.

function saveName() {
    let name = document.getElementById("playerName").value.trim();

    // Here we prevent the player from submitting an empty name
    if (name === "") {
        document.getElementById("welcome").textContent = "Please type a name first.";
        return;
    }

    setCookie("playerName", name, 60); // Save for 60 days

    showPlayer();
}

// Allows the player to change their previously saved name.

function changeName() {

    deleteCookie("playerName");
    document.getElementById("playerName").value = "";

    // Update the interface to allow the player to enter a new name

    showPlayer();
}

showPlayer();