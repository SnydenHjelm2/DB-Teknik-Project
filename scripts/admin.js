const admin = {
    driver() {
        this.elements.hideAll();
        for (let key in this.elements.buttons) {
            this.elements.buttons[key].addEventListener("click", () => {
                for (let b of document.querySelectorAll(".active")) {
                    b.classList.remove("active");
                }

                this.elements.hideAll();
                this.elements.buttons[key].classList.add("active");
                this.elements.show(this.elements.divs[key].parent, "flex");
            });
        }
        this.elements.hide(this.elements.parent);

        for (let key in this.elements.divs) {
            this.elements.divs[key].button.addEventListener("click", async () => {
                await this.methods[key]();
            });
        }
    },

    elements: {
        buttons: {
            add_product: document.querySelector("#admin-buttons .add-product"),

            add_supplier: document.querySelector("#admin-buttons .add-supplier")
        },

        divs: {
            add_product: {
                button: document.querySelector("#add-product button"),

                parent: document.querySelector("#add-product")
            },

            add_supplier: {
                address: document.querySelector("#add-supplier .address"),

                button: document.querySelector("#add-supplier button"),

                name: document.querySelector("#add-supplier .name"),

                parent: document.querySelector("#add-supplier"),

                phoneNr: document.querySelector("#add-supplier .phone-nr"),

                status: document.querySelector("#add-supplier .status")
            }
        },

        hide(e) {
            e.style.display = "none";
        },

        hideAll() {
            for (let key in this.divs) {
                this.divs[key].parent.style.display = "none";
            }
        },

        parent: document.querySelector("#admin"),

        show(e, type) {
            e.style.display = type;
        }
    },

    methods: {
        async add_supplier() {
            const email = localStorage.getItem("email");
            if (!email) {
                admin.elements.divs.add_supplier.status.textContent = "No user logged in";
                return;
            }

            const name = admin.elements.divs.add_supplier.name.value;
            const phoneNr = admin.elements.divs.add_supplier.phoneNr.value;
            const address = admin.elements.divs.add_supplier.address.value;
            if (!name || !phoneNr || !address) {
                admin.elements.divs.add_supplier.status.textContent = "One or more fields empty";
                return;
            }

            let result = await request.send("add/supplier", "POST", {
                email: email,
                name: name,
                phoneNr: phoneNr,
                address: address
            });

            if (result.ok) {
                admin.elements.divs.add_supplier.status.textContent = "Supplier added!";
            } else {
                admin.elements.divs.add_supplier.status.textContent = `Error: ${result.reso.error}`;
            }
        }
    }
}

admin.driver();