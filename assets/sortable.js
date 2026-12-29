// Makes the tables inside of <div class="sortable"> sortable by clicking a column title.
(() => {
    const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
    const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

    // "23 June 2008" as a number that sorts by date, anything else as it is
    const keyOf = (text) => {
        const date = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(text);
        const month = date ? months.indexOf(date[2].toLowerCase()) : -1;
        return month < 0 ? text : String(Number(date[3]) * 10000 + (month + 1) * 100 + Number(date[1]));
    };

    // These always go to the end, there is nothing to compare
    const isUnknown = (text) => text === "" || text === "TODO" || text === "Not set" || text === "Cancelled";

    const compare = (a, b, direction) => {
        if (isUnknown(a) || isUnknown(b))
            return isUnknown(a) - isUnknown(b);
        return direction * collator.compare(keyOf(a), keyOf(b));
    };

    for (const table of document.querySelectorAll(".sortable table")) {
        const body = table.tBodies[0];
        const original = [...body.rows];
        const headers = [...table.tHead.rows[0].cells];

        headers.forEach((header, column) => {
            const button = document.createElement("button");
            button.type = "button";
            button.append(...header.childNodes);
            header.append(button);

            button.addEventListener("click", () => {
                const previous = header.getAttribute("aria-sort");
                const next = previous === null ? "ascending" : previous === "ascending" ? "descending" : null;

                headers.forEach((other) => other.removeAttribute("aria-sort"));
                if (next !== null)
                    header.setAttribute("aria-sort", next);

                const text = (row) => row.cells[column].textContent.trim();
                const direction = next === "descending" ? -1 : 1;
                body.append(...(next === null ? original : [...original].sort((a, b) => compare(text(a), text(b), direction))));
            });
        });
    }
})();
