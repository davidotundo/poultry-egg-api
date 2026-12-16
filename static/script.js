const API_URL = "/api/eggs";

// Fetch and display egg production records
async function getEggs() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not retrieve egg records.");
        }

        const data = await response.json();

        // Summary cards
        document.getElementById("totalEggs").textContent =
            data.total_eggs;

        document.getElementById("recordCount").textContent =
            data.records.length;

        const average = data.records.length
            ? (data.total_eggs / data.records.length).toFixed(1)
            : 0;

        document.getElementById("averageEggs").textContent = average;

        // Production records table
        const recordsTable = document.getElementById("eggRecords");

        recordsTable.innerHTML = "";

        if (data.records.length === 0) {
            recordsTable.innerHTML =
                '<tr><td colspan="3">No production records yet.</td></tr>';
            return;
        }

        data.records.forEach(record => {
            const row = document.createElement("tr");

            const shedCell = document.createElement("td");
            shedCell.textContent = record.shed_name
                .toLowerCase()
                .replace(/\b\w/g, char => char.toUpperCase());

            const countCell = document.createElement("td");
            countCell.textContent = record.count;

            const dateCell = document.createElement("td");
            dateCell.textContent = new Date(record.date).toLocaleString();

            row.appendChild(shedCell);
            row.appendChild(countCell);
            row.appendChild(dateCell);

            recordsTable.appendChild(row);
        });

    } catch (error) {
        console.error("Error:", error);
    }
}

// Submit new egg production record
document.getElementById("eggForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const shedName = document.getElementById("shed_name").value.trim();
    const count = Number(document.getElementById("count").value);

    const button = this.querySelector("button");
    const message = document.getElementById("formMessage");

    button.disabled = true;
    button.textContent = "Saving...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                shed_name: shedName,
                count: count
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Could not save record.");
        }

        message.textContent = "Production record saved successfully!";
        message.style.color = "green";

        this.reset();

        await getEggs();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";

    } finally {
        button.disabled = false;
        button.textContent = "+ Save Production Record";
    }
});

// Load dashboard data
getEggs();
