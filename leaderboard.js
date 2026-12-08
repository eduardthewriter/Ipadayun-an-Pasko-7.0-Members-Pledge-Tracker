const goal = 100000;
const minimumPledgeCents = 700000;
const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function rankMembers(entries) {
  if (!Array.isArray(entries)) throw new Error("Rankings must be an array.");
  const members = entries.map((entry) => {
    if (typeof entry?.name !== "string" || !entry.name.trim() ||
        typeof entry.amount !== "number" || !Number.isFinite(entry.amount) || entry.amount < 0) {
      throw new Error("Every member needs a name and a valid amount.");
    }
    const cents = Math.round(entry.amount * 100);
    if (!Number.isSafeInteger(cents) || cents / 100 !== entry.amount) {
      throw new Error("Amounts must use at most two decimal places.");
    }
    return { name: entry.name.trim(), cents };
  });
  members.sort((a, b) => b.cents - a.cents || a.name.localeCompare(b.name));

  let rank = 0;
  return members.map((member, index) => {
    if (member.cents !== members[index - 1]?.cents) rank = index + 1;
    return { ...member, rank };
  });
}

async function loadRankings() {
  const status = document.querySelector("#status");
  try {
    const response = await fetch("rankings.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Rankings request failed.");
    const members = rankMembers(await response.json());
    const totalCents = members.reduce((sum, member) => sum + member.cents, 0);
    if (!Number.isSafeInteger(totalCents)) throw new Error("Combined amount is too large.");
    const total = totalCents / 100;
    document.querySelector("#total").textContent = currency.format(total);
    document.querySelector("#percent").textContent = new Intl.NumberFormat("en-PH", {
      style: "percent", maximumFractionDigits: 1,
    }).format(total / goal);
    document.querySelector("#progress").value = Math.min(total, goal);

    if (!members.length) {
      status.textContent = "No member totals have been published yet.";
      return;
    }
    const table = document.querySelector("#leaderboard");
    const rows = document.createDocumentFragment();
    for (const member of members) {
      const row = document.createElement("tr");
      row.insertCell().textContent = member.rank;
      row.insertCell().textContent = member.name;
      const amount = row.insertCell();
      amount.textContent = currency.format(member.cents / 100);
      const pledgeStatus = document.createElement("span");
      const remaining = minimumPledgeCents - member.cents;
      pledgeStatus.className = "pledge-status";
      pledgeStatus.textContent = remaining > 0
        ? `${currency.format(remaining / 100)} to minimum`
        : "Minimum reached";
      amount.append(pledgeStatus);
      rows.append(row);
    }
    table.tBodies[0].replaceChildren(rows);
    table.hidden = false;
    status.hidden = true;
  } catch (error) {
    document.querySelector("#progress").hidden = true;
    status.textContent = "Rankings are temporarily unavailable. Please try again later.";
    console.error(error);
  }
}

loadRankings();
