const repository = "eduardthewriter/Ipadayun-an-Pasko-7.0-Members-Pledge-Tracker";
const branch = "main";
const filePath = "/contents/rankings.json";
const signIn = document.querySelector("#sign-in");
const status = document.querySelector("#editor-status");
const form = document.querySelector("#ranking-form");
const fieldset = form.querySelector("fieldset");
const rows = document.querySelector("#member-rows");
const template = document.querySelector("#member-template");
let token;
let fileSha;

async function gitHub(path = "", options = {}) {
  const response = await fetch(`https://api.github.com/repos/${repository}${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      ...(options.body && { "Content-Type": "application/json" }),
    },
  });
  if (!response.ok) {
    const error = new Error("GitHub could not complete the request.");
    error.status = response.status;
    throw error;
  }
  return response.json();
}

function addMember(member = { name: "", amount: "" }) {
  const row = template.content.firstElementChild.cloneNode(true);
  const name = row.querySelector('[name="member"]');
  name.value = member.name;
  row.querySelector('[name="amount"]').value = member.amount;
  name.addEventListener("input", () => name.setCustomValidity(""));
  row.querySelector("button").addEventListener("click", () => {
    row.remove();
    document.querySelector("#add-member").focus();
  });
  rows.append(row);
  return name;
}

async function openEditor(error, data) {
  try {
    if (error || !data?.token) {
      status.textContent = "GitHub sign-in failed. Allow pop-ups and check that GitHub OAuth is enabled in Netlify.";
      return;
    }
    token = data.token;
    const repo = await gitHub();
    if (!repo.permissions?.push) {
      status.textContent = "This GitHub account needs write access to the tracker repository.";
      token = undefined;
      return;
    }
    const file = await gitHub(`${filePath}?ref=${branch}`);
    const bytes = Uint8Array.from(atob(file.content), (character) => character.charCodeAt(0));
    const members = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(members) || members.some((member) =>
      typeof member?.name !== "string" || typeof member.amount !== "number")) {
      throw new Error("Unexpected ranking data");
    }
    rows.replaceChildren();
    members.forEach(addMember);
    fileSha = file.sha;
    form.hidden = false;
    signIn.hidden = true;
    status.textContent = members.length ? "Edit the totals, then save your changes." : "Add your first member to get started.";
  } catch {
    token = undefined;
    status.textContent = "The rankings could not be loaded from GitHub. Try signing in again.";
  } finally {
    signIn.disabled = false;
  }
}

signIn.addEventListener("click", () => {
  if (typeof window.netlify?.default !== "function") {
    status.textContent = "The sign-in service could not load. Refresh this page and try again.";
    return;
  }
  signIn.disabled = true;
  status.textContent = "Waiting for GitHub sign-in…";
  try {
    new window.netlify.default({}).authenticate({ provider: "github", scope: "public_repo" }, openEditor);
  } catch {
    signIn.disabled = false;
    status.textContent = "The sign-in window could not open. Allow pop-ups and try again.";
  }
});

document.querySelector("#add-member").addEventListener("click", () => addMember().focus());

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!token || !fileSha || fieldset.disabled) return;
  const members = [];
  for (const row of rows.children) {
    const name = row.querySelector('[name="member"]');
    const amount = row.querySelector('[name="amount"]').valueAsNumber;
    if (!name.value.trim()) {
      name.setCustomValidity("Enter a member name.");
      name.reportValidity();
      return;
    }
    if (!Number.isSafeInteger(Math.round(amount * 100)) || amount < 0) {
      status.textContent = "Enter a valid, nonnegative peso amount for each member.";
      return;
    }
    members.push({ name: name.value.trim(), amount });
  }
  fieldset.disabled = true;
  status.textContent = "Saving rankings…";
  try {
    const bytes = new TextEncoder().encode(JSON.stringify(members, null, 2) + "\n");
    const content = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
    const result = await gitHub(filePath, {
      method: "PUT",
      body: JSON.stringify({ message: "Update member fundraising totals", branch, sha: fileSha, content }),
    });
    fileSha = result.content.sha;
    status.textContent = "Rankings saved. The public page will update after Netlify finishes deploying.";
  } catch (error) {
    if (error.status === 409) {
      status.textContent = "Someone else changed the rankings. Copy your unsaved changes, then refresh to load the current totals.";
    } else if (error.status === 401 || error.status === 403) {
      status.textContent = "GitHub refused the save. Check your account’s write access and the publishing branch rules.";
    } else {
      status.textContent = "The save could not be confirmed. Check the latest totals before trying again.";
    }
  } finally {
    fieldset.disabled = false;
  }
});
