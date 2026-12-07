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

            add_supplier: document.querySelector("#admin-buttons .add-supplier"),

            edit_date: document.querySelector("#admin-buttons .edit-date"),

            reset_date: document.querySelector("#admin-buttons .reset-date")
        },

        divs: {
            add_product: {
                base_price: document.querySelector("#add-product .base-price"),

                button: document.querySelector("#add-product button"),

                code: document.querySelector("#add-product .code"),

                name: document.querySelector("#add-product .name"),

                parent: document.querySelector("#add-product"),

                quantity: document.querySelector("#add-product .quantity"),

                status: document.querySelector("#add-product .status"),

                supplier: document.querySelector("#add-product .supplier"),

                type: document.querySelector("#add-product .type")
            },

            add_supplier: {
                address: document.querySelector("#add-supplier .address"),

                button: document.querySelector("#add-supplier button"),

                name: document.querySelector("#add-supplier .name"),

                parent: document.querySelector("#add-supplier"),

                phoneNr: document.querySelector("#add-supplier .phone-nr"),

                status: document.querySelector("#add-supplier .status")
            },

            edit_date: {
                button: document.querySelector("#edit-date button"),

                date: document.querySelector("#edit-date .date"),

                parent: document.querySelector("#edit-date"),

                status: document.querySelector("#edit-date .status")
            },

            reset_date: {
                button: document.querySelector("#reset-date button"),

                parent: document.querySelector("#reset-date"),

                status: document.querySelector("#reset-date .status")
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
        async add_product() {
            const email = localStorage.getItem("email");
            if (!email) return false;

            let code = parseInt(admin.elements.divs.add_product.code.value);
            let name = admin.elements.divs.add_product.name.value;
            let type = admin.elements.divs.add_product.type.value;
            let quantity = parseInt(admin.elements.divs.add_product.quantity.value);
            let basePrice = parseInt(admin.elements.divs.add_product.base_price.value);
            let supplier = admin.elements.divs.add_product.supplier.value;

            if (!name || !type || !supplier) {
                admin.elements.divs.add_product.status.textContent = "One or more fields empty";
                return;
            }

            if (!code || !quantity || !basePrice) {
                admin.elements.divs.add_product.status.textContent = "Code, Quantity and Base Price must be Numbers";
                return;
            }

            let result = await request.send("add/product", "POST", {
                email: email,
                code: code,
                name: name,
                type: type,
                quantity: quantity,
                basePrice: basePrice,
                supplier: supplier
            });

            if (result.ok) {
                admin.elements.divs.add_product.status.textContent = "Product successfully added!";
            } else {
                admin.elements.divs.add_product.status.textContent = `Error: ${result.reso.error}`;
            }
        },

        async add_supplier() {
            const email = localStorage.getItem("email");
            if (!email) return false;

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
        },

        edit_date() {
            let dateValue = admin.elements.divs.edit_date.date.value;
            dateValue = dateValue.split("-");
            let result = date.set(dateValue[2], dateValue[1], dateValue[0]);
            if (result) admin.elements.divs.edit_date.status.textContent = "Date set!";
            else admin.elements.divs.edit_date.status.textContent = "Invalid date, date not edited";
        },

        reset_date() {
            date.reset();
            admin.elements.divs.reset_date.status.textContent = "Date reset!";
        },
    }
}

admin.driver();