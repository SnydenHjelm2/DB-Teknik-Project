CREATE TABLE projekt.user(
    firstname varchar(20),
    lastname varchar(30),
    email varchar(255) PRIMARY KEY,
    address varchar,
    city varchar,
    country varchar,
    phone_nr varchar UNIQUE,
    password varchar(255),
    admin BOOLEAN DEFAULT FALSE
);

CREATE TABLE projekt.supplier(
    supplier_name varchar,
    phone_nr varchar,
    address varchar,
    id SERIAL PRIMARY KEY
);

CREATE TABLE projekt.product_desc(
    id SERIAL PRIMARY KEY,
    product_name varchar(50),
    product_description varchar(255)
);

CREATE TABLE projekt.product(
    id SERIAL PRIMARY KEY,
    quantity int,
    base_price int,
    product_desc_id int,
    supplier int,
    product_code varchar(20) UNIQUE,

    FOREIGN KEY (product_desc_id) REFERENCES projekt.product_desc(id),
    FOREIGN KEY (supplier) REFERENCES projekt.supplier(id)
);

CREATE TABLE projekt.orders(
    id SERIAL PRIMARY KEY,
    date timestamp,
    placed_by varchar,
    confirmed BOOLEAN DEFAULT FALSE
);

CREATE TABLE projekt.discount(
    discount_code varchar(20) PRIMARY KEY,
    discount_reason varchar(255)
);

CREATE TABLE projekt.discount_period(
    id SERIAL PRIMARY KEY,
    start_date date,
    end_date date,
    percentage int,
    discount_code varchar(20),

    FOREIGN KEY (discount_code) REFERENCES projekt.discount(discount_code)
);

CREATE TABLE projekt.product_discount(
    product_id int,
    discount_period_id int,

    PRIMARY KEY (product_id, discount_period_id),

    FOREIGN KEY (product_id) REFERENCES projekt.product(id),
    FOREIGN KEY (discount_period_id) REFERENCES projekt.discount_period(id)
);

CREATE TABLE projekt.order_product(
    order_nr int,
    product_id int,
    amount int,
    discount int,
    price numeric(10,2)

    PRIMARY KEY (order_nr, product_id),

    FOREIGN KEY (order_nr) REFERENCES projekt.order(id)
    ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES projekt.product(id),
    FOREIGN KEY (discount) REFERENCES projekt.discount_period(id)
);