// Saves a cookie for some days

function setCookie(cookieName, cookieValue, expireDays) {
    let date = new Date();
    date.setTime(date.getTime() + (expireDays * 24 * 60 * 60 * 1000));
    let expires = "expires=" + date.toUTCString();
    document.cookie = cookieName + "=" + encodeURIComponent(cookieValue) + ";" + expires + ";path=/";
}

// Returns cookie value, or empty if missing

function getCookie(cookieName) {
    let name = cookieName + "=";
    let parts = document.cookie.split(";");
    for (let i = 0; i < parts.length; i++) {
        let part = parts[i].trim();
        if (part.indexOf(name) === 0) {
            return decodeURIComponent(part.substring(name.length));
        }
    }
    return "";
}

// Deletes a cookie using a past date

function deleteCookie(cookieName) {
    document.cookie = cookieName + "=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/";
}

// Session ID is saved in a cookie
// so player can resume after closing browser

function saveSessionId(sessionId) {
    setCookie("sessionId", sessionId, 1);
}

// Returns the saved session ID
function getSessionId() {
    return getCookie("sessionId");
}

// Removes the saved session ID
function clearSessionId() {
    deleteCookie("sessionId");
}
