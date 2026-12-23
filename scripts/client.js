const elements = {
    main: document.querySelector("main"),

    products: document.querySelector("#products"),

    search: {
        button: document.querySelector("#search button"),

        code: document.querySelector("#search .product-code"),

        date: document.querySelector("#search .product-discount"),

        max_price: document.querySelector("#search .max-price"),
        
        min_price: document.querySelector("#search .min-price"),

        name: document.querySelector("#search .product-name"),

        parent: document.querySelector("#search"),

        reset: document.querySelector("#search .reset"),

        status: document.querySelector("#search .status"),

        supplier: document.querySelector("#search .product-supplier")
    }
}

const orders = {
    async delete(order_id) {

        let result = await request.send("orders/delete", "POST", {
            order_id: order_id,
            email: localStorage.getItem("email")
        });

        if (result.ok) {
            Array.from(this.elements.content.children).forEach(x => {
                if (x.order_id === order_id) x.remove();
            });
            this.elements.status.textContent = "Order successfully deleted!";
        } else {
            this.elements.status.textContent = `Error: ${result.reso.error}`;
        }
    },

    driver() {
        this.hide(this.elements.parent);
        this.hide(this.elements.content);

        this.elements.view.addEventListener("click", async () => {
            this.show(this.elements.content);
            await this.render();
        });

        this.elements.hide.addEventListener("click", () => {
            this.hide(this.elements.content);
            this.elements.status.textContent = "...";
        });
    },

    elements: {
        content: document.querySelector("#orders .content"),

        hide: document.querySelector("#orders .hide"),

        parent: document.querySelector("#orders"),

        status: document.querySelector("#orders .status"),

        view: document.querySelector("#orders .view")
    },

    hide(e) {
        e.style.display = "none";
    },

    async render() {
        let result = await request.send(`orders/user?email=${localStorage.getItem("email")}`);
        
        if (result.ok) {
            if (result.reso.length === 0) {
                this.elements.status.textContent = "You have no orders";
                return;
            }

            let order_ids = result.reso.map(x => x.order_id).reduce((acc, curr) => {
                if (!acc.includes(curr)) acc.push(curr);
                return acc;
            }, []);
            
            this.elements.content.innerHTML = "";
            for (let order_id of order_ids) {
                let products = result.reso.filter(x => x.order_id === order_id);
                
                let order = document.createElement("div");
                order.classList.add("card");
                order.innerHTML = `
                    <h4>Order Nr: ${products[0].order_id}</h4>
                    <p>Placed: ${products[0].date}</p>
                    <p>Products:</p>
                `;
                products.forEach(p => {
                    let html = `<p>${p.product_name} (${p.amount})`;
                    if (p.discount_code !== null) {
                        html += ` - Discount: ${p.discount_code} (${p.percentage}%)</p>`;
                    }
                    order.innerHTML += html;
                });
                order.innerHTML += `
                    <p>Total price: ${products[0].price}</p>
                    <p>Confirmed: ${(products[0].confirmed)}</p>
                `;
                if (!products[0].confirmed) {
                    order.innerHTML += `<button class="delete">Delete order</button>`;
                    order.querySelector(".delete").addEventListener("click", async () => {
                        await this.delete(order_id);
                    });
                }
                order.order_id = order_id;
                this.elements.content.appendChild(order);
            }
        } else {
            this.elements.status.textContent = `Error: ${result.reso.error}`;
        }
    },

    show(e, type = "flex") {
        e.style.display = type;
    }
}

const products = {
    all: [],

    discounts: [],

    async driver() {
        let result = await request.send("products");
        let discounts = await request.send(`discounts/date?date=${await date.get()}`);
        if (result.ok && discounts.ok) {
            this.all = result.reso;
            this.discounts = discounts.reso;
            await this.render(result.reso);
        }
    },

    price(product_id, discount) {
        let product = this.all.find(x => x.product_id === product_id);

        if (!discount) return {
            discount: false,
            price: product.base_price
        };
        
        return {
            discount: true,
            price: product.base_price * (1 - discount.percentage / 100),
            code: discount.discount_code,
            percentage: discount.percentage
        };
    },

    price_search(price) {
        let max_price = Number(elements.search.max_price.value);
        let min_price = Number(elements.search.min_price.value);

        if (isNaN(max_price) && isNaN(min_price)) return true;

        if (max_price && min_price) {
            if (price <= max_price && price >= min_price) return true;
            else return false;
        } else if (max_price) {
            if (price <= max_price) return true;
            else return false;
        } else if (min_price) {
            if (price >= min_price) return true;
            else return false;
        }

        return true;
    },

    async render(products) {
        elements.products.innerHTML = "";

        let discount_date;
        if (elements.search.date.value) discount_date = elements.search.date.value;
        else discount_date = await date.get();
        let discounts = await request.send(`discounts/date?date=${discount_date}`);
        this.discounts = discounts.reso;

        let n_products = 0;
        products = products.sort((a, b) => a.product_name.localeCompare(b.product_name));
        for (let product of products) {
            let div = document.createElement("div");
            div.classList.add("card");
            div.innerHTML = `
                <h4>${product.product_name} (${product.product_code})</h4>
                <p>${product.product_description}</p>
                <p>Supplier: ${product.supplier}</p>
                <p class="price"></p>
                <button product-id="${product.product_id}">Add to cart</button>
                <select>
                    <option value="">Select amount</option>
                </select>
            `;

            let final_price = this.price(product.product_id, this.discounts.find(x => x.product_id === product.product_id));
            if (!this.price_search(final_price.price)) continue;
            
            if (final_price.discount) {
                div.querySelector(".price").innerHTML = `Price: <del>${product.base_price}</del> ${final_price.price}<br>Discount applied: ${final_price.code} (${final_price.percentage}%)`;
            } else {
                div.querySelector(".price").textContent = `Price: ${final_price.price}`;
            }

            let amount;
            if (product.quantity > 20) amount = 20;
            else amount = product.quantity;

            for (let i = 0; i < amount; i++) {
                let o = document.createElement("option");
                o.value = i + 1;
                o.textContent = i + 1;
                div.querySelector("select").appendChild(o);
            }

            div.querySelector("button").addEventListener("click", (e) => {
                if (!localStorage.getItem("email")) {
                    alert("You are not logged in.\nPlease log in if you wish to add products to your cart");
                    return;
                }
                cart.add(
                    parseInt(e.target.getAttribute("product-id")),
                    parseInt(div.querySelector("select").value) 
                );
            });
            elements.products.appendChild(div);
            n_products++;
        }

        elements.search.status.textContent = `${n_products} product(s) found`;
    },

    async search(params) {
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
}

const search = {
    driver() {
        this.empty();
        elements.search.button.addEventListener("click", async () => {
            let name = elements.search.name.value;
            let code = elements.search.code.value;
            let supplier = elements.search.supplier.value;

            let result = await products.search({name: name, code: code, supplier: supplier});
            if (result.ok) {
                await products.render(result.reso);
            } else {
                elements.search.status.textContent = `Error: ${result.reso.error}`;
            }
        });

        elements.search.reset.addEventListener("click", async () => {
            this.empty();
            await products.driver();
            elements.search.status.textContent = `Showing all products`;
        });
    },

    empty() {
        for (let e of document.querySelectorAll("#search input")) {
            e.value = "";
        }
    }
}

products.driver();
orders.driver();
search.driver();