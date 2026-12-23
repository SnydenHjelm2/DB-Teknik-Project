const admin = {
    async discounts(parent) {
        let result = await request.send("discounts");
        parent.innerHTML = "";
        let firstO = document.createElement("option");
        firstO.textContent = "Select discount code";
        firstO.value = "";
        parent.appendChild(firstO);

        for (let disount of result.reso) {
            let o = document.createElement("option");
            o.value = disount.discount_code;
            o.textContent = disount.discount_code;
            parent.appendChild(o);
        }
    },

    driver() {
        this.elements.hideAll();
        this.elements.empty();
        for (let key in this.elements.buttons) {
            this.elements.buttons[key].addEventListener("click", async () => {
                for (let b of document.querySelectorAll(".active")) {
                    b.classList.remove("active");
                }

                this.elements.hideAll();
                this.elements.buttons[key].classList.add("active");
                this.elements.show(this.elements.divs[key].parent, "flex");

                if (this.extra[key]) await this.extra[key]();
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
            add_discount: document.querySelector("#admin-buttons .add-discount"),

            add_product: document.querySelector("#admin-buttons .add-product"),

            add_supplier: document.querySelector("#admin-buttons .add-supplier"),

            all_products: document.querySelector("#admin-buttons .all-products"),

            apply_discount: document.querySelector("#admin-buttons .apply-discount"),

            delete_product: document.querySelector("#admin-buttons .delete-product"),

            discount_history: document.querySelector("#admin-buttons .discount-history"),

            edit_date: document.querySelector("#admin-buttons .edit-date"),

            edit_quantity: document.querySelector("#admin-buttons .edit-quantity"),

            most_ordered: document.querySelector("#admin-buttons .most-ordered"),

            reset_date: document.querySelector("#admin-buttons .reset-date"),

            unconfirmed_orders: document.querySelector("#admin-buttons .unconfirmed-orders")
        },

        divs: {
            add_discount: {
                button: document.querySelector("#add-discount button"),

                code: document.querySelector("#add-discount .code"),

                parent: document.querySelector("#add-discount"),

                reason: document.querySelector("#add-discount .reason"),

                status: document.querySelector("#add-discount .status")
            },

            add_product: {
                base_price: document.querySelector("#add-product .base-price"),

                button: document.querySelector("#add-product button"),

                code: document.querySelector("#add-product .code"),

                desc: document.querySelector("#add-product .desc"),

                name: document.querySelector("#add-product .name"),

                parent: document.querySelector("#add-product"),

                quantity: document.querySelector("#add-product .quantity"),

                status: document.querySelector("#add-product .status"),

                supplier: document.querySelector("#add-product .supplier")
            },

            add_supplier: {
                address: document.querySelector("#add-supplier .address"),

                button: document.querySelector("#add-supplier button"),

                name: document.querySelector("#add-supplier .name"),

                parent: document.querySelector("#add-supplier"),

                phoneNr: document.querySelector("#add-supplier .phone-nr"),

                status: document.querySelector("#add-supplier .status")
            },

            all_products: {
                code: document.querySelector("#all-products .search .code"),

                button: document.querySelector("#all-products button"),

                name: document.querySelector("#all-products .search .name"),

                parent: document.querySelector("#all-products"),

                products: document.querySelector("#all-products .products"),

                reset: document.querySelector("#all-products .reset"),

                status: document.querySelector("#all-products .status"),

                supplier: document.querySelector("#all-products .search .supplier")
            },

            apply_discount: {
                button: document.querySelector("#apply-discount button"),

                discount: document.querySelector("#apply-discount .discount"),

                end_date: document.querySelector("#apply-discount .end-date"),

                form: document.querySelector("#apply-discount form"),

                parent: document.querySelector("#apply-discount"),

                percentage: document.querySelector("#apply-discount .percentage"),

                start_date: document.querySelector("#apply-discount .start-date"),

                status: document.querySelector("#apply-discount .status")
            },

            delete_product: {
                button: document.querySelector("#delete-product button"),

                parent: document.querySelector("#delete-product"),

                product: document.querySelector("#delete-product .product"),

                status: document.querySelector("#delete-product .status")
            },  

            discount_history: {
                button: document.querySelector("#discount-history button"),

                parent: document.querySelector("#discount-history"),

                products: document.querySelector("#discount-history .products"),

                status: document.querySelector("#discount-history .status")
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

                status: document.querySelector("#edit-quantity .status")
            },

            most_ordered: {
                button: document.querySelector("#most-ordered button"),

                months: document.querySelector("#most-ordered .months"),

                parent: document.querySelector("#most-ordered"),

                status: document.querySelector("#most-ordered .status")
            },

            reset_date: {
                button: document.querySelector("#reset-date button"),

                parent: document.querySelector("#reset-date"),

                status: document.querySelector("#reset-date .status")
            },

            unconfirmed_orders: {
                button: document.querySelector("#unconfirmed-orders button"),

                orders: document.querySelector("#unconfirmed-orders .orders"),

                parent: document.querySelector("#unconfirmed-orders"),

                status: document.querySelector("#unconfirmed-orders .status")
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

    extra: {
        async add_product() {
            await admin.suppliers(admin.elements.divs.add_product.supplier);
        },

        async all_products() {
            let result = await request.send("products");
            if (result.ok) {
                admin.elements.divs.all_products.products.innerHTML = "";
                for (let product of result.reso) {
                    let div = document.createElement("div");
                    div.classList.add("card");
                    div.innerHTML = `
                        <h4>${product.product_name} (${product.product_code})</h4>
                        <p>${product.product_description}</p>
                        <p>Supplier: ${product.supplier}</p>
                        <p>Quantity: ${product.quantity}</p>
                        <p>Base price: ${product.base_price}</p>
                    `;
                    admin.elements.divs.all_products.products.appendChild(div);
                }
            } else {
                admin.elements.divs.all_products.status.textContent = `Error: ${result.reso.error}`;
            }

            if (!admin.elements.divs.all_products.reset.hasListener) {
                admin.elements.divs.all_products.reset.addEventListener("click", async () => {
                    await admin.extra.all_products();
                    admin.elements.divs.all_products.status.textContent = "Showing all products";
                    admin.elements.divs.all_products.reset.hasListener = true;
                });
            }
        },

        async apply_discount() {
            await admin.products(admin.elements.divs.apply_discount.form, "checkbox");
            await admin.discounts(admin.elements.divs.apply_discount.discount);
        },

        async delete_product() {
            await admin.products(admin.elements.divs.delete_product.product, "select");
        },

        async discount_history() {
            let result = await request.send("discounts/history");
            if (result.ok) {
                admin.elements.divs.discount_history.products.innerHTML = "";
                let discount = result.reso.map(x => x.discount_code).reduce((acc, curr) => {
                    if (!acc.includes(curr)) acc.push(curr);
                    return acc;
                }, []);
                for (let code of discount) {
                    for (let obj of result.reso) {
                        if (obj.discount_code !== code) continue;

                        let product_card = document.createElement("div");
                        product_card.classList.add("card");
                        product_card.innerHTML = `
                            <h4>${obj.product_name} (${obj.product_code})</h4>
                            <p>${obj.product_description}</p>
                            <p>Discount code: ${code}</p>
                            <p>${obj.start_date} - ${obj.end_date}</p>
                            <p>${obj.percentage}% off</p>
                            <p>Final price: ${percentage(obj.base_price, obj.percentage)}</p>
                        `;
                        admin.elements.divs.discount_history.products.appendChild(product_card);
                    }
                }
            } else {
                admin.elements.divs.discount_history.status.textContent = `Error: ${result.reso.error}`;
            }
        },

        async edit_quantity() {
            await admin.products(admin.elements.divs.edit_quantity.product, "select", true);
        },

        async most_ordered() {
            let result = await request.send("orders");
            if (result.ok) {
                admin.elements.divs.most_ordered.months.innerHTML = "";
                let months = result.reso.map(x => x.date.split(" ")[0]).reduce((acc, curr) => {
                let month = `${curr.split("-")[0]}-${curr.split("-")[1]}`;
                if (!acc.includes(month)) acc.push(month);
                    return acc;
                }, []);
                months = months.sort((a, b) =>  b.localeCompare(a));
            
                for (let month of months) {
                    let products = result.reso.filter(x => x.date.includes(month));
                    let product_ids = products.map(x => x.product_id).reduce((acc, curr) => {
                        if (!acc.includes(curr)) acc.push(curr);
                        return acc;
                    }, []);
                
                    let div = document.createElement("div");
                    div.classList.add("card");
                    div.innerHTML = `<h4>Month: ${month}</h4>`;

                    for (let id of product_ids) {
                        let product = products.filter(x => x.product_id === id);
                        let total_amount = product.map(x => x.amount).reduce((acc, curr) => {
                            return acc + curr
                        });
                        let p = document.createElement("p");
                        p.textContent = `${product[0].product_name} (${product[0].product_code}): ${total_amount}`;
                        div.appendChild(p);
                    }
                    admin.elements.divs.most_ordered.months.appendChild(div);
                }
            } else {
                admin.elements.divs.most_ordered.status.textContent = `Error: ${result.reso.error}`;
            }
        },

        async unconfirmed_orders() {
            let result = await request.send("orders/unconfirmed");
            if (result.ok) {
                admin.elements.divs.unconfirmed_orders.orders.innerHTML = "";
                const order_ids = result.reso.map(x => x.order_id).reduce((acc, curr) => {
                    if (!acc.includes(curr)) acc.push(curr);
                    return acc;
                }, []);
                
                for (let id of order_ids) {
                    let products = result.reso.filter(x => x.order_id === id);
                    let order = document.createElement("div");
                    order.classList.add("card");
                    order.innerHTML = `
                        <h4>Order Nr: ${id}</h4>
                        <p>Placed by: ${products[0].placed_by}</p>
                        <p>Date placed: ${products[0].date}</p>
                        <p class="discount">Discount code(s) applied:<br></p>
                    `;
                    products.map(x => {
                        return {
                            product_name: x.product_name, 
                            percentage: x.percentage, 
                            discount_code: x.discount_code
                        }
                    }).forEach(x => {
                        if (x.discount_code !== null) {
                            order.querySelector(".discount").innerHTML += `
                                ${x.product_name} (${x.discount_code}, ${x.percentage}%)<br>
                            `;
                        } else {
                            order.querySelector(".discount").innerHTML += `
                                ${x.product_name} (none)<br>
                            `;
                        }
                    });

                    let price = document.createElement("p");
                    price.textContent = `Final Price: ${products.map(x => x.price).reduce((acc, curr) => {
                        return parseFloat(acc) + parseFloat(curr);
                    }, 0)}`;
                    order.appendChild(price);

                    let product_count = document.createElement("p");
                    product_count.textContent = `Total product amount (unique): ${products.map(x => x.amount).reduce((acc, curr) => {
                        return acc + curr;
                    }, 0)} (${products.length})`;
                    order.appendChild(product_count);

                    admin.elements.divs.unconfirmed_orders.orders.appendChild(order);

                    order.innerHTML += `<button order-id="${id}">Confirm</button>`;
                    order.querySelector("button").addEventListener("click", async (e) => {
                        const order_id = parseInt(e.target.getAttribute("order-id"));
                        let result = await request.send("orders/confirm", "POST", {
                            email: localStorage.getItem("email"),
                            order_id: order_id
                        });
                        if (!result.ok) {
                            admin.elements.divs.unconfirmed_orders.status.textContent = `Error: ${result.reso.error}`;
                            return;
                        }

                        admin.elements.divs.unconfirmed_orders.status.textContent = `Order confirmed!`;
                        await admin.extra.unconfirmed_orders();
                    });
                }
            } else {
                admin.elements.divs.unconfirmed_orders.status.textContent = `Error: ${result.reso.error}`;
            }
        }
    },

    methods: {
        async add_discount() {
            const email = localStorage.getItem("email");
            if (!email) return false;

            let code = admin.elements.divs.add_discount.code.value;
            let reason = admin.elements.divs.add_discount.reason.value;
            if (!code || !reason) {
                admin.elements.divs.add_discount.status.textContent = "One or more fields empty";
                return;
            }
            let result = await request.send("add/discount", "POST", {
                email: email,
                code: code,
                reason: reason
            });
            if (result.ok) {
                admin.elements.divs.add_discount.status.textContent = "Discount successfully added!";
            } else {
                admin.elements.divs.add_discount.status.textContent = `Error: ${result.reso.error}`;
            }
        },

        async add_product() {
            const email = localStorage.getItem("email");
            if (!email) return false;

            let code = admin.elements.divs.add_product.code.value;
            let name = admin.elements.divs.add_product.name.value;
            let desc = admin.elements.divs.add_product.desc.value;
            let quantity = parseInt(admin.elements.divs.add_product.quantity.value);
            let basePrice = parseInt(admin.elements.divs.add_product.base_price.value);
            let supplier = parseInt(admin.elements.divs.add_product.supplier.value);

            if (!name || !desc || !code) {
                admin.elements.divs.add_product.status.textContent = "One or more fields empty";
                return;
            }

            if (!quantity || !basePrice || !supplier) {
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

        async all_products() {
            let name = admin.elements.divs.all_products.name.value;
            let code = admin.elements.divs.all_products.code.value;
            let supplier = admin.elements.divs.all_products.supplier.value;

            if (!name && !code && !supplier) {
                admin.elements.divs.all_products.status.textContent = "All fields empty";
                return;
            }

            let result = await products.search({
                name: name,
                code: code,
                supplier: supplier
            });

            if (result.ok) {
                admin.elements.divs.all_products.products.innerHTML = "";
                admin.elements.divs.all_products.status.textContent = `${result.reso.length} products found`;
                for (let product of result.reso) {
                    let div = document.createElement("div");
                    div.classList.add("card");
                    div.innerHTML = `
                        <h4>${product.product_name} (${product.product_code})</h4>
                        <p>${product.product_description}</p>
                        <p>Supplier: ${product.supplier}</p>
                        <p>Quantity: ${product.quantity}</p>
                        <p>Base price: ${product.base_price}</p>
                    `;
                    admin.elements.divs.all_products.products.appendChild(div);
                }
            } else {
                admin.elements.divs.all_products.status.textContent = `Error: ${result.reso.error}`;
                return;
            }
        },

        async apply_discount() {
            let email = localStorage.getItem("email");
            if (!email) return false;

            let boxes = admin.elements.divs.apply_discount.form.querySelectorAll("input");
            let checked = Array.from(boxes).filter(x => x.checked).map(y => parseInt(y.value));
            if (checked.length === 0) {
                admin.elements.divs.apply_discount.status.textContent = "No products chosen";
                return;
            }
            
            let discount = admin.elements.divs.apply_discount.discount.value;
            let start_date = admin.elements.divs.apply_discount.start_date.value;
            let end_date = admin.elements.divs.apply_discount.end_date.value;
            let percentage = parseInt(admin.elements.divs.apply_discount.percentage.value);
            if (!discount || !start_date || !end_date || !percentage) {
                admin.elements.divs.apply_discount.status.textContent = "One or more fields empty";
                return;
            }

            let result = await request.send("apply/discount", "POST", {
                email: email,
                products: checked,
                discount_code: discount,
                start_date: start_date,
                end_date: end_date,
                percentage: percentage
            });
            if (result.ok) {
                admin.elements.divs.apply_discount.status.textContent = "Products added to discount";
            } else {
                admin.elements.divs.apply_discount.status.textContent = `Error: ${result.reso.error}`;
            }
        },

        async delete_product() {
            const product_id = parseInt(admin.elements.divs.delete_product.product.value);
            if (isNaN(product_id)) {
                admin.elements.divs.delete_product.status.textContent = "Product value not whole number";
                return;
            }
            let result = await request.send(`delete/product`, "DELETE", {
                email: localStorage.getItem("email"),
                product_id: product_id
            });
            if (result.ok) {
                admin.elements.divs.delete_product.status.textContent = "Product deleted";
                await admin.products(admin.elements.divs.delete_product.product, "select");
            } else {
                admin.elements.divs.delete_product.status.textContent = `Error: ${result.reso.error}`;
            }
        },

        async discount_history() {
            await admin.extra.discount_history();
            admin.elements.divs.discount_history.status.textContent = "Updated!";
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

        async most_ordered() {
            await admin.extra.most_ordered();
            admin.elements.divs.most_ordered.status.textContent = "Updated!";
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

        async unconfirmed_orders() {
            await admin.extra.unconfirmed_orders();
            admin.elements.divs.unconfirmed_orders.status.textContent = "Updated!";
        }
    },

    async products(parent, type, quantity) {
        let result = await request.send("products");
        parent.innerHTML = "";
        
        switch (type) {
            case "checkbox":
                for (let product of result.reso) {
                    let label = document.createElement("label");
                    label.textContent = `${product.product_name} (${product.product_code})`;
                    let box = document.createElement("input");
                    box.type = "checkbox";
                    box.classList.add("checkbox");
                    box.value = product.product_id;
                    parent.appendChild(box);
                    parent.appendChild(label);
                }
                break;

            case "select":
                let firstO = document.createElement("option");
                firstO.textContent = "Select product";
                firstO.value = "";
                parent.appendChild(firstO);

                for (let product of result.reso) {
                    let o = document.createElement("option");
                    o.value = product.product_id;
                    o.textContent = `${product.product_name} (${product.product_code})`;
                    if (quantity) o.textContent += ` (${product.quantity})`;
                    parent.appendChild(o);
                }
                break;
        }
    },

    async suppliers(parent) {
        let result = await request.send("suppliers");
        parent.innerHTML = "";
        let firstO = document.createElement("option");
        firstO.textContent = "Select supplier";
        firstO.value = "";
        parent.appendChild(firstO);

        for (let supplier of result.reso) {
            let o = document.createElement("option");
            o.value = supplier.id;
            o.textContent = supplier.supplier_name;
            parent.appendChild(o);
        }
    }
}

admin.driver();