const account = {
    driver() {
        this.elements.log_in.button.addEventListener("click", async () => {
            await this.logIn();
        });
        this.elements.register.button.addEventListener("click", async () => {
            await this.register();
        });
        this.elements.log_out.button.addEventListener("click", () => {
            this.logOut();
        });
        localStorage.removeItem("email");
        this.elements.log_out.hide();
        this.empty();
    },

    elements: {
        log_in: {
            button: document.querySelector("#log-in button"),

            email: document.querySelector("#log-in .email"),

            hide() {
                this.parent.style.display = "none";
            },

            parent: document.querySelector("#log-in"),

            pwd: document.querySelector("#log-in .pwd"),

            show() {
                this.parent.style.display = "flex";
            },

            status: document.querySelector("#log-in .status")
        },

        log_out: {
            button: document.querySelector("#log-out button"),

            hide() {
                this.parent.style.display = "none";  
                this.p.textContent = "";
            },

            p: document.querySelector("#log-out p"),

            parent: document.querySelector("#log-out"),

            show(user) {
                this.parent.style.display = "flex";
                this.p.textContent = `Logged in as: ${user.firstname} ${user.lastname} (${user.email})`;
                if (user.admin) {
                    this.p.textContent += " (admin)";
                    admin.elements.show(admin.elements.parent, "flex");
                }
            }
        },

        register: {
            address: document.querySelector("#register .address"),

            city: document.querySelector("#register .city"),

            country: document.querySelector("#register .country"),

            button: document.querySelector("#register button"),

            email: document.querySelector("#register .email"),

            firstname: document.querySelector("#register .firstname"),

            hide() {
                this.parent.style.display = "none";
            },

            lastname: document.querySelector("#register .lastname"),

            parent: document.querySelector("#register"),

            phoneNr: document.querySelector("#register .phone-nr"),

            pwd: document.querySelector("#register .pwd"),

            show() {
                this.parent.style.display = "flex";
            },

            status: document.querySelector("#register .status"),

            username: document.querySelector("#register .username"),
        }
    },

    empty() {
        for (let element of document.querySelectorAll("#register input")) {
            element.value = "";
        }

        for (let element of document.querySelectorAll("#log-in input")) {
            element.value = "";
        }

        this.elements.log_in.status.textContent = "";
        this.elements.register.status.textContent = "";
    },

    async logIn() {
        const email = this.elements.log_in.email.value + "@example.com"; //TEMP DURING DEVELOPMENT
        const pwd = this.elements.log_in.pwd.value;
        if (!email || !pwd) {
            this.elements.log_in.status.textContent = "Error: One or more fields empty";
            return;
        }

        let result = await request.send(`log-in?email=${email}&password=${pwd}`);
        if (result.ok) {
            this.elements.log_in.status.textContent = "Log in success!";
            localStorage.setItem("email", result.reso.email);
            this.elements.log_in.hide();
            this.elements.register.hide();
            this.elements.log_out.show(result.reso);
            cart.show(cart.elements.parent, "flex");
            orders.show(orders.elements.parent);
        } else {
            this.elements.log_in.status.textContent = "Error: " + result.reso.error;
        }
    },

    logOut() {
        this.elements.log_out.hide();
        this.elements.log_in.show();
        this.elements.register.show();
        localStorage.removeItem("email");
        this.empty();
        admin.elements.hide(admin.elements.parent);
        cart.hide(cart.elements.parent);
        cart.empty();
        orders.hide(orders.elements.parent);
        orders.hide(orders.elements.content);
    },

    async register() {
        const firstname = this.elements.register.firstname.value;
        const lastname = this.elements.register.lastname.value;
        const email = this.elements.register.email.value;
        const address = this.elements.register.address.value;
        const city = this.elements.register.city.value;
        const country = this.elements.register.country.value;
        const phoneNr = this.elements.register.phoneNr.value;
        const pwd = this.elements.register.pwd.value;

        if (!firstname || !lastname || !email || !address || !city || !country || !phoneNr || !pwd) {
            this.elements.register.status.textContent = "Error: One or more fields empty";
            return;
        }

        let result = await request.send("register", "POST", {
            firstname: firstname,
            lastname: lastname,
            email: email,
            address: address,
            city: city,
            country: country,
            phoneNr: phoneNr,
            password: pwd
        });

        if (result.ok) {
            this.elements.register.status.textContent = "Register successfull! You may now log in";
        } else {
            this.elements.register.status.textContent = `Error: ${request.reso.error}`;
        }
    }
}

account.driver();