const cart = {
    async add(product_id, amount) {
        if (isNaN(amount)) {
            alert("Please select an amount");
            return;
        }

        let already = this.all.find(x => x.product_id === product_id);
        if (already) {
            alert("Product already in cart");
            return;
        }

        this.elements.status.textContent = "...";
        let product = products.all.find(x => x.product_id === product_id);
        let discounts = await request.send(`discounts/date?date=${await date.get()}`);
        if (!discounts.ok) {
            alert(`Error: ${discounts.reso.error}`);
            return;
        }
        let discount = discounts.reso.find(x => x.product_id === product_id) ?? null;

        let div = document.createElement("div");
        div.classList.add("card");
        div.innerHTML = `
            <h4>${product.product_name} (${product.product_code})</h4>
            <p>${product.product_description}</p>
            <p>Supplier: ${product.supplier}</p>
            <p class="price"></p>
            <button>Remove from cart</button>
            <p>Amount: ${amount}</p>
        `;
        let final_price = products.price(product_id, discount);
        if (final_price.discount) {
            div.querySelector(".price").innerHTML = `Price: <del>${product.base_price * amount}</del> ${final_price.price * amount}<br>Discount applied: ${final_price.code} (${final_price.percentage}%)`;
        } else {
            div.querySelector(".price").textContent = `Price: ${final_price.price * amount}`;
        }

        this.elements.total_price.textContent = `${parseInt(this.elements.total_price.textContent) + (final_price.price * amount)}`;

        div.querySelector("button").addEventListener("click", () => {
            this.remove(product_id);
        });

        this.all.push({
            product_id: product_id,
            product_data: product,
            discount: discount,
            final_price: final_price.price * amount,
            amount: amount,
            element: div
        });

        this.elements.content.appendChild(div);
        this.elements.status.textContent = "Product(s) added to cart!";
    },

    all: [],

    driver() {
        this.hide(this.elements.parent);
        this.hide(this.elements.content);
        this.hide(this.elements.actions);

        this.elements.clear.addEventListener("click", () => {
            this.empty();
        });

        this.elements.open.addEventListener("click", () => {
            this.show(this.elements.content);
            this.show(this.elements.actions);
        });

        this.elements.close.addEventListener("click", () => {
            this.hide(this.elements.content);
            this.hide(this.elements.actions);
        });

        this.elements.order.addEventListener("click", async () => {
            await this.order();
        });
    },

    elements: {
        actions: document.querySelector("#cart .actions"),

        clear: document.querySelector("#cart .clear"),
        
        close: document.querySelector("#cart .close"),

        content: document.querySelector("#cart-content"),

        open: document.querySelector("#cart .open"),

        order: document.querySelector("#cart .order"),

        parent: document.querySelector("#cart"),

        status: document.querySelector("#cart .status"),

        total_price: document.querySelector("#cart .total-price"),
    },

    empty() {
        for (let cart_item of this.all.map(x => x)) {
            this.remove(cart_item.product_id);
        }
    },

    hide(e) {
        e.style.display = "none";
    },

    async order() {
        let cart_products = this.all.map(x => x);
        if (cart_products.length === 0) {
            this.elements.status.textContent = "No products in cart";
            return;
        }
        let result = await request.send("orders/create", "POST", {
            email: localStorage.getItem("email"),
            date: await date.get() + " " + new Date().toLocaleTimeString("se-SE", {timeZone: "Europe/Stockholm"}),
            products: cart_products
        });

        if (result.ok) {
            for (let p of cart_products) {
                this.remove(p.product_id);
            }

            this.elements.status.textContent = `${result.reso.success}`;
        } else {
            this.elements.status.textContent = `Error: ${result.reso.error}`;
        }
    },

    remove(product_id) {
        let card_item = this.all.find(x => x.product_id === product_id);
        this.elements.total_price.textContent = `${parseInt(this.elements.total_price.textContent) - card_item.final_price}`;
        this.all.splice(this.all.findIndex(x => x.product_id === product_id), 1);
        card_item.element.remove();
        this.elements.status.textContent = "Product(s) removed from cart";
    },

    show(e, type = "flex") {
        e.style.display = type;
    }
}

cart.driver();