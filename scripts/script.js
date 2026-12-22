const date = {
    current: "",

    async driver() {
        let date = new Date();
        await this.init(date.toLocaleDateString("se-SE"));
    },

    async get() {
        return this.current;
    },

    async init(date) {
        let result = await request.send("date", "POST", {
            date: date,
            email: "admin@example.com"
        });
        if (result.ok) {
            let date = await request.send("date")
            this.current = date.reso.date;
            await products.driver();
        }
        return result;
    },

    async set(date, email) {
        let options = {
            date: date
        }
        if (localStorage.getItem("email")) {
            options.email = localStorage.getItem("email")
        } else {
            options.email = email;
        }

        let result = await request.send("date", "POST", options);
        if (result.ok) {
            let date = await request.send("date")
            this.current = date.reso.date;
            await products.driver();
        }

        return result;
    }
}

const drivers = {
    async run() {
        localStorage.clear();
        //Date
        await date.driver();
    }
}

const percentage = (price, percent) => {
    return price * (1 - percent / 100);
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

drivers.run();