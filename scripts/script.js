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
        //Admin
        await admin.elements.divs.add_product.suppliers();
        await admin.elements.divs.edit_quantity.products();

        //Date
        await date.driver();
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
drivers.run();