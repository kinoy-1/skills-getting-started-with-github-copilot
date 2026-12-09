document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  async function unregister(activity, email) {
    try {
      const response = await fetch(`/activities/${encodeURIComponent(activity)}/unregister?email=${encodeURIComponent(email)}`, { method: "DELETE" });
      const result = await response.json();
      messageDiv.textContent = result.message || result.detail || "Unregistered";
      messageDiv.className = response.ok ? "success" : "error";
      await fetchActivities();
    } catch (error) {
      messageDiv.textContent = "Failed to unregister. Please try again.";
      messageDiv.className = "error";
    }
  }

  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();
      activitiesList.innerHTML = "";
      activitySelect.innerHTML = '<option value="">-- Select an activity --</option>';
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";
        const spotsLeft = details.max_participants - details.participants.length;
        const participants = details.participants.map((email) => `<li>${email} <button class="delete-participant" data-activity="${name}" data-email="${email}" title="Remove participant">🗑️</button></li>`).join("");
        activityCard.innerHTML = `<h4>${name}</h4><p>${details.description}</p><p><strong>Schedule:</strong> ${details.schedule}</p><p><strong>Availability:</strong> ${spotsLeft} spots left</p><p><strong>Participants:</strong></p><ul class="participants-list">${participants || "<li>No participants yet</li>"}</ul>`;
        activitiesList.appendChild(activityCard);
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
      document.querySelectorAll(".delete-participant").forEach((button) => {
        button.addEventListener("click", () => unregister(button.dataset.activity, button.dataset.email));
      });
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("email").value;
    const activity = activitySelect.value;
    try {
      const response = await fetch(`/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`, { method: "POST" });
      const result = await response.json();
      messageDiv.textContent = result.message || result.detail || "Signed up";
      messageDiv.className = response.ok ? "success" : "error";
      if (response.ok) {
        signupForm.reset();
        await fetchActivities();
      }
    } catch (error) {
      messageDiv.textContent = "Failed to sign up. Please try again.";
      messageDiv.className = "error";
    }
  });

  fetchActivities();
});
