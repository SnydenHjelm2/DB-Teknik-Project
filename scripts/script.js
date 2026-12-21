const date = {
    current: "",

    async driver() {
        let result = await request.send("date");
        this.current = result.reso.date;
    },

    async set(date) {
        let result = await request.send("date", "POST", {
            date: date,
            email: localStorage.getItem("email")
        });
        if (result.ok) await this.driver();
        return result;
    }
}

const drivers = {
    async run() {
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

const search = async (params) => {
    let endpoint = "products/search?";
    for (let key in params) {
        if (params[key] !== "") {
            endpoint += `${key}=${params[key]}&`;
        }
    }
    endpoint = endpoint.slice(0, -1);
    
    let result = await request.send(endpoint);
    return result;
}

date.driver();
drivers.run();