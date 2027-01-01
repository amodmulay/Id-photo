import "./privacy.css";
import { isCountingOff, setCountingOff } from "./lib/analytics";

const box = document.getElementById("countOn") as HTMLInputElement;
const status = document.getElementById("countStatus")!;

box.checked = !isCountingOff(() => localStorage);
box.disabled = false;
box.addEventListener("change", () => {
  if (setCountingOff(!box.checked, () => localStorage)) {
    status.textContent = box.checked ? "Counting is on in this browser." : "Counting is off in this browser. Nothing more will be sent.";
  } else {
    box.checked = !box.checked;
    status.textContent = "Your browser blocks storage, so this choice could not be saved.";
  }
});
