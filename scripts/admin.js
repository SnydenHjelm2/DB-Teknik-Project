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
    },

    elements: {
        buttons: {
            add_product: document.querySelector("#admin-buttons .add-product"),

            add_supplier: document.querySelector("#admin-buttons .add-supplier")
        },

        divs: {
            add_product: {
                parent: document.querySelector("#add-product")
            },

            add_supplier: {
                address: document.querySelector("#add-supplier, .address"),

                button: document.querySelector("#add-supplier button"),

                name: document.querySelector("#add-supplier .name"),

                parent: document.querySelector("#add-supplier"),

                phoneNr: document.querySelector("#add-suppler .phone-nr")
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

        }
    }
}

admin.driver();