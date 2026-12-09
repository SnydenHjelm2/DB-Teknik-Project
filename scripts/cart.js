const cart = {
    driver() {
        this.hide(this.elements.parent);
    },

    elements: {
        content: document.querySelector("#cart-content"),

        parent: document.querySelector("#cart")
    },

    hide(e) {
        e.style.display = "none";
    },

    show(e, type) {
        e.style.display = type;
    }
}

cart.driver();