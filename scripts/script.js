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