let guestList = ["Angela", "Jack", "Pam", "Lara"];

let rsvpStatus = {
    Angela: "Attending",
    Jack: "Not attending",
    Pam: "Attending",
    Lara: "Maybe"
};

let guestName = prompt("What is your name?");

if (guestList.includes(guestName)) {
    alert(`Welcome! Your RSVP status: ${rsvpStatus[guestName]}`);
} else {
    alert("Sorry, maybe next time.");
}
