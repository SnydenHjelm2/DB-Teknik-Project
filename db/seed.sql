INSERT INTO projekt.supplier (supplier_name, phone_nr, address)
VALUES
('TechSource AB', '0701234567', 'Stockholm, Sweden'),
('Global Electronics', '0707654321', 'Gothenburg, Sweden'),
('Nordic Components', '0709876543', 'Malmo, Sweden');

INSERT INTO projekt.product_desc (product_name, product_description)
VALUES
('Wireless Mouse', 'Ergonomic wireless mouse with adjustable DPI'),
('Mechanical Keyboard', 'Mechanical keyboard with RGB lighting'),
('USB-C Hub', 'Multiport USB-C hub with HDMI and USB 3.0'),
('Gaming Headset', 'Over-ear gaming headset with surround sound'),
('Monitor Stand', 'Adjustable aluminium monitor stand');

INSERT INTO projekt.product
(quantity, base_price, product_desc_id, supplier, product_code)
VALUES
(
    50, 299,
    (SELECT id FROM projekt.product_desc WHERE product_name = 'Wireless Mouse'),
    (SELECT id FROM projekt.supplier WHERE supplier_name = 'TechSource AB'),
    'MOUSE-001'
),
(
    30, 899,
    (SELECT id FROM projekt.product_desc WHERE product_name = 'Mechanical Keyboard'),
    (SELECT id FROM projekt.supplier WHERE supplier_name = 'Global Electronics'),
    'KEYBOARD-001'
),
(
    75, 499,
    (SELECT id FROM projekt.product_desc WHERE product_name = 'USB-C Hub'),
    (SELECT id FROM projekt.supplier WHERE supplier_name = 'Nordic Components'),
    'HUB-001'
),
(
    20, 699,
    (SELECT id FROM projekt.product_desc WHERE product_name = 'Gaming Headset'),
    (SELECT id FROM projekt.supplier WHERE supplier_name = 'TechSource AB'),
    'HEADSET-001'
),
(
    15, 399,
    (SELECT id FROM projekt.product_desc WHERE product_name = 'Monitor Stand'),
    (SELECT id FROM projekt.supplier WHERE supplier_name = 'Global Electronics'),
    'STAND-001'
);

INSERT INTO projekt.discount (discount_code, discount_reason)
VALUES
('WINTER10', 'Winter sale'),
('HOLIDAY20', 'Holiday promotion'),
('CLEARANCE', 'End of year clearance');

INSERT INTO projekt.discount_period
(start_date, end_date, percentage, discount_code)
VALUES
('2026-12-20', '2026-12-30', 10, 'WINTER10'),
('2026-12-22', '2027-01-05', 20, 'HOLIDAY20'),
('2027-01-10', '2027-01-20', 30, 'CLEARANCE'),
('2027-01-15', '2027-01-25', 15, 'WINTER10');

INSERT INTO projekt.product_discount (product_id, discount_period_id)
SELECT p.id, dp.id
FROM (VALUES
    ('MOUSE-001', 'WINTER10'),
    ('KEYBOARD-001', 'HOLIDAY20'),
    ('HUB-001', 'WINTER10'),
    ('HEADSET-001', 'CLEARANCE'),
    ('STAND-001', 'WINTER10')
) AS assignments(product_code, discount_code)
JOIN projekt.product p
    ON p.product_code = assignments.product_code
JOIN projekt.discount_period dp
    ON dp.discount_code = assignments.discount_code
    AND (
        (assignments.discount_code = 'WINTER10' AND dp.start_date = '2026-12-20')
        OR
        (assignments.discount_code = 'HOLIDAY20' AND dp.start_date = '2026-12-22')
        OR
        (assignments.discount_code = 'CLEARANCE' AND dp.start_date = '2027-01-10')
    );

INSERT INTO projekt.orders (date, placed_by, confirmed)
SELECT
    '2026-12-22 14:30:00',
    email,
    TRUE
FROM projekt.user
WHERE admin = TRUE
ORDER BY email
LIMIT 1;

INSERT INTO projekt.orders (date, placed_by, confirmed)
SELECT
    '2026-12-23 10:15:00',
    email,
    FALSE
FROM projekt.user
WHERE admin = TRUE
ORDER BY email
LIMIT 1;

INSERT INTO projekt.order_product
(order_nr, product_id, amount, discount, price)

SELECT
    o.id,
    p.id,
    2,
    dp.id,
    ROUND(p.base_price * (1 - dp.percentage / 100.0), 2)
FROM projekt.orders o
JOIN projekt.product p
    ON p.product_code = 'MOUSE-001'
JOIN projekt.discount_period dp
    ON dp.discount_code = 'WINTER10'
    AND dp.start_date = '2026-12-20'
WHERE o.date = '2026-12-22 14:30:00';

INSERT INTO projekt.order_product
(order_nr, product_id, amount, discount, price)

SELECT
    o.id,
    p.id,
    1,
    dp.id,
    ROUND(p.base_price * (1 - dp.percentage / 100.0), 2)
FROM projekt.orders o
JOIN projekt.product p
    ON p.product_code = 'KEYBOARD-001'
JOIN projekt.discount_period dp
    ON dp.discount_code = 'HOLIDAY20'
    AND dp.start_date = '2026-12-22'
WHERE o.date = '2026-12-22 14:30:00';