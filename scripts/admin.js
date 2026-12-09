const admin = {
    driver() {
        this.elements.hideAll();
        this.elements.empty();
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

            edit_quantity: document.querySelector("#admin-buttons .edit-quantity"),

            reset_date: document.querySelector("#admin-buttons .reset-date")
        },

        divs: {
            add_product: {
                base_price: document.querySelector("#add-product .base-price"),

                button: document.querySelector("#add-product button"),

                code: document.querySelector("#add-product .code"),

                desc: document.querySelector("#add-product .desc"),

                name: document.querySelector("#add-product .name"),

                parent: document.querySelector("#add-product"),

                quantity: document.querySelector("#add-product .quantity"),

                status: document.querySelector("#add-product .status"),

                supplier: document.querySelector("#add-product .supplier"),

                async suppliers() {
                    let result = await request.send("suppliers");

                    for (let supplier of result.reso) {
                        let o = document.createElement("option");
                        o.value = supplier.supplier_name;
                        o.textContent = supplier.supplier_name;
                        this.supplier.appendChild(o);
                    }
                }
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

            edit_quantity: {
                button: document.querySelector("#edit-quantity button"),

                decrease: document.querySelector("#edit-quantity .decrease"),

                increase: document.querySelector("#edit-quantity .increase"),

                parent: document.querySelector("#edit-quantity"),

                product: document.querySelector("#edit-quantity .product"),

                async products() {
                    let result = await request.send("products");

                    for (let product of result.reso) {
                        let o = document.createElement("option");
                        o.value = product.id;
                        o.textContent = `${product.product_name} (${product.product_code})`;
                        this.product.appendChild(o);
                    }
                },

                status: document.querySelector("#edit-quantity .status")
            },

            reset_date: {
                button: document.querySelector("#reset-date button"),

                parent: document.querySelector("#reset-date"),

                status: document.querySelector("#reset-date .status")
            }
        },

        empty() {
            for (let e of document.querySelectorAll("#admin div input")) {
                e.value = "";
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

            let code = admin.elements.divs.add_product.code.value;
            let name = admin.elements.divs.add_product.name.value;
            let desc = admin.elements.divs.add_product.desc.value;
            let quantity = parseInt(admin.elements.divs.add_product.quantity.value);
            let basePrice = parseInt(admin.elements.divs.add_product.base_price.value);
            let supplier = admin.elements.divs.add_product.supplier.value;

            if (!name || !supplier || !desc || !code) {
                admin.elements.divs.add_product.status.textContent = "One or more fields empty";
                return;
            }

            if (!quantity || !basePrice) {
                admin.elements.divs.add_product.status.textContent = "Code, Quantity and Base Price must be Numbers";
                return;
            }

            let result = await request.send("add/product", "POST", {
                email: email,
                code: code,
                name: name,
                desc: desc,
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

        async edit_date() {
            let dateValue = admin.elements.divs.edit_date.date.value;
            if (!dateValue) {
                admin.elements.divs.edit_date.status.textContent = "No date set";
                return;
            }
            let result = await date.set(dateValue);
            if (result.ok) {
                admin.elements.divs.edit_date.status.textContent = "Date changed";
            } else {
                admin.elements.divs.edit_date.status.textContent = `Error: ${result.reso.error}`;
            }
        },

        async edit_quantity() {
            let product = parseInt(admin.elements.divs.edit_quantity.product.value);
            let decrease = parseInt(admin.elements.divs.edit_quantity.decrease.value);
            let increase = parseInt(admin.elements.divs.edit_quantity.increase.value);

            if (!product) {
                admin.elements.divs.edit_quantity.status.textContent = "One or more fields not set or not whole numbers";
                return;
            }

            if (!decrease && !increase) {
                admin.elements.divs.edit_quantity.status.textContent = "Atleast one of Decrease or Increase must be set";
                return;
            }

            let result = await request.send("quantity", "POST", {
                email: localStorage.getItem("email"),
                product: product,
                decrease: decrease,
                increase: increase
            });

            if (result.ok) {
                admin.elements.divs.edit_quantity.status.textContent = "Quantity changed";
            } else {
                admin.elements.divs.edit_quantity.status.textContent = `Error: ${result.reso.error}`;
            }
        },

        async reset_date() {
            let currentDate = new Date();
            let result = await date.set(currentDate.toLocaleDateString());
            if (result.ok) {
                admin.elements.divs.reset_date.status.textContent = "Date reset";
            } else {
                admin.elements.divs.reset_date.status.textContent = `Error: ${result.reso.error}`;
            }
        },
    }
}

admin.driver();