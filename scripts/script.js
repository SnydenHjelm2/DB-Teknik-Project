const date = {
    current: {},

    driver() {
        const date = new Date();
        this.current.day = date.getDate();
        this.current.year = date.getFullYear();
        this.current.month = date.getMonth();
        this.current.string = date.toLocaleDateString();
    },

    reset() {
        this.driver();
    },

    rules(month) {
        const big = [1, 3, 5, 7, 8, 10, 12];
        const small = [4, 6, 9, 11];

        if (big.includes(month)) return 31;

        if (small.includes(month)) return 30;

        return 29;
    },

    set(day, month, year = 2026) {
        day = parseInt(day);
        month = parseInt(month);
        year = parseInt(year);

        if (isNaN(day) || isNaN(month) || isNaN(year)) return false;
        if (year < 2026) return false;
        if (month < 1 || month > 12) return false;
        if (day < 1 || day > this.rules(month)) return false;

        this.current.day = day;
        this.current.month = month;
        this.current.year = year;
        this.current.string = `${year}-${month}-${day}`;
        return true;
    }
}

const request = {
    async send(endpoint, method = "GET", body = null) {
        let options = {
            method: method.toUpperCase(),
            headers: {"content-type": "application/json"},
        }

        if (body) options.body = JSON.stringify(body);

        let resp = await fetch(`http://localhost:8000/${endpoint}`, options);
        let reso = await resp.json();

        return {
            status: resp.status,
            ok: resp.ok,
            reso: reso
        };
    }
}

date.driver();