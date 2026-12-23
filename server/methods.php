<?php 

require_once __DIR__ . "/connection.php";

class Add {
    public static function discount($input) {
        global $pdo;

        $email = $input["email"] ?? null;
        $code = $input["code"] ?? null;
        $reason = $input["reason"] ?? null;

        $user = User::isAdmin($email);
        if (!$user) return sendResp(["error" => "User is not admin"], 401);
        if (!$code || !$reason) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $stmt = $pdo->prepare(
                "INSERT INTO projekt.discount(discount_code, discount_reason)
                VALUES (:code, :reason)"
            );
            $good = $stmt->execute(["code" => $code, "reason" => $reason]);
            if (!$good) sendResp(["error" => "Discount not added"], 400);

            return sendResp(["success" => "Discount added!"]);
        } catch (Throwable $e) {
            error($e);
        }
    }
    
    public static function supplier($input) {
        global $pdo;
        $email = $input["email"] ?? null;
        if (!$email) return sendResp(["error" => "Missing email attribute"], 400);
        $user = User::isAdmin($email);
        if (!$user) return sendResp(["error" => "User is not admin"], 401);

        $name = $input["name"];
        $phoneNr = $input["phoneNr"];
        $address = $input["address"];

        if (!$name || !$phoneNr || !$address) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $stmt = $pdo->prepare(
                "INSERT INTO projekt.supplier (supplier_name, phone_nr, address) VALUES (
                    :name,
                    :phone_nr,
                    :address
                )"
            );

            $stmt->execute([
                "name" => $name,
                "phone_nr" => $phoneNr,
                "address" => $address
            ]);

            return sendResp(["success" => "Supplier added"], 201);
        } catch (Throwable $e) {
            error($e);
        }
    }
}

function CORS() {
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Headers: *");
    header("Access-Control-Allow-Methods: *");
}

class Date {
    public static function get() {
        global $pdo;

        try {
            $stmt = $pdo->prepare(
                "SELECT * FROM projekt.application_date"
            );

            $stmt->execute();

            $date = $stmt->fetch(PDO::FETCH_ASSOC);

            return sendResp($date, 200);
        } catch (Throwable $e) {
            error_log($e->getMessage());
            return sendResp(["error" => $e->getMessage()], 500);
        }
    }

    public static function set($input) {
        global $pdo;

        $email = $input["email"] ?? null;
        $date = $input["date"] ?? null;
        if (!$date || !$email) return sendResp(["error" => "Missing attributes"], 400);

        $user = User::isAdmin($email);
        if (!$user) return sendResp(["error" => "User is not admin"], 401);

        try {
            $stmt = $pdo->prepare(
                "UPDATE projekt.application_date
                SET date = :date"
            );

            $stmt->execute([
                "date" => $date
            ]);

            return sendResp(["success" => "Application date updated"], 200);
        } catch (Throwable $e) {
            error($e);
        }
    }
}

class Discount {
    public static function all() {
        global $pdo;

        try {
            $stmt = $pdo->prepare(
                "SELECT * FROM projekt.discount"
            );

            $stmt->execute();

            $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return sendResp($products, 200);
        } catch (Throwable $e) {
            error($e);
        }
    }

    public static function apply($input) {
        global $pdo;

        $email = $input["email"] ?? null;
        $user = User::isAdmin($email);
        if (!$user) return sendResp(["error" => "User is not admin"], 401);

        $products = $input["products"] ?? null;
        $discount_code = $input["discount_code"] ?? null;
        $start_date = $input["start_date"] ?? null;
        $end_date = $input["end_date"] ?? null;
        $percentage = $input["percentage"] ?? null;
        if (!$products || !$discount_code || !$start_date || !$end_date || !$percentage) return sendResp(["error" => "Missing attrbutes"], 400);

        try {
            $pdo->beginTransaction();

            foreach($products as $product) {
                $stmt = $pdo->prepare(
                    "SELECT p.id AS product_id
                    FROM projekt.product AS p
                    JOIN projekt.product_discount AS pd ON pd.product_id = p.id
                    JOIN projekt.discount_period AS dp ON dp.id = pd.discount_period_id
                    WHERE p.id = :product_id
                    AND dp.start_date <= :new_end_date
                    AND dp.end_date >= :new_start_date"
                );

                $stmt->execute([
                    "product_id" => $product,
                    "new_start_date" => $start_date,
                    "new_end_date" => $end_date
                ]);

                if ($stmt->fetch()) {
                    $pdo->rollBack();
                    return sendResp(["error" => "One or more products already applied to discount during that period"], 409);
                }
            }

            $discount_period_stmt = $pdo->prepare(
                "INSERT INTO projekt.discount_period(start_date, end_date, percentage, discount_code)
                VALUES (:start_date, :end_date, :percentage, :discount_code)
                RETURNING *"
            );
            $discount_period_stmt->execute([
                "start_date" => $start_date,
                "end_date" => $end_date,
                "percentage" => $percentage,
                "discount_code" => $discount_code
            ]);
            $created = $discount_period_stmt->fetch(PDO::FETCH_ASSOC);
            if (!$created) {
                $pdo->rollBack();
                return sendResp(["error" => "Discount period could not be added"], 400);
            }
            
            foreach($products as $product) {
                $product_discount_stmt = $pdo->prepare(
                    "INSERT INTO projekt.product_discount(product_id, discount_period_id)
                    VALUES (:product_id, :discount_period_id)"
                );
                $good = $product_discount_stmt->execute([
                    "product_id" => $product,
                    "discount_period_id" => $created["id"]
                ]);

                if (!$good) {
                    $pdo->rollBack();
                    return sendResp(["error" => "Connection could not be added"], 400);
                }
            }

            $pdo->commit();
            return sendResp(["success" => "Discount code applied!"]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            error($e);
        }
    }

    public static function date($params) {
        global $pdo;

        $date = $params["date"] ?? null;
        if (!$date) return sendResp(["error" => "date param not set"]);

        try {
            $stmt = $pdo->prepare(
                "SELECT d.discount_code AS discount_code,
                d.discount_reason AS discount_reason,
                dp.start_date AS start_date,
                dp.end_date AS end_date,
                dp.percentage AS percentage,
                dp.id AS discount_period_id,
                p.id AS product_id
                FROM projekt.discount AS d
                JOIN projekt.discount_period AS dp ON dp.discount_code = d.discount_code
                JOIN projekt.product_discount AS conn ON conn.discount_period_id = dp.id
                JOIN projekt.product AS p ON conn.product_id = p.id
                WHERE dp.start_date <= :date
                AND dp.end_date >= :date"
            );
            $stmt->execute(["date" => $date]);
            $discounts = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return sendResp($discounts);
        } catch (Throwable $e) {
            error($e);
        }
    }

    public static function history() {
        global $pdo;

        try {
            $stmt = $pdo->prepare(
                "SELECT d.discount_code AS discount_code,
                d.discount_reason AS discount_reason,
                dp.start_date AS start_date,
                dp.end_date AS end_date,
                dp.percentage AS percentage,
                p.id AS product_id,
                p.quantity AS quantity,
                p.base_price AS base_price,
                p.supplier AS supplier,
                p.product_code AS product_code,
                pd.product_name AS product_name,
                pd.product_description AS product_description
                FROM projekt.discount AS d
                JOIN projekt.discount_period as dp ON d.discount_code = dp.discount_code
                JOIN projekt.product_discount AS conn ON dp.id = conn.discount_period_id
                JOIN projekt.product AS p ON conn.product_id = p.id
                JOIN projekt.product_desc AS pd ON p.product_desc_id = pd.id"
            );
            $stmt->execute();
            $result = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return sendResp($result);
        } catch (Throwable $e) {
            error($e);
        }
    }
}

function error($e) {
    error_log($e->getMessage());
    return sendResp(["error" => $e->getMessage()], 500);
}

class Order {
    public static function all() {
        global $pdo;

        try {
            $stmt = $pdo->prepare(
                "SELECT o.id AS order_id,
                o.date AS date,
                o.confirmed AS confirmed,
                op.amount AS amount,
                p.id AS product_id,
                p.product_code AS product_code,
                p.quantity AS quantity,
                pd.product_name AS product_name,
                pd.product_description AS product_description
                FROM projekt.orders AS o
                JOIN projekt.order_product AS op ON op.order_nr = o.id
                JOIN projekt.product AS p ON p.id = op.product_id
                JOIN projekt.product_desc AS pd ON p.product_desc_id = pd.id"
            );
            $stmt->execute();
            $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
            return sendResp($orders);
        } catch (Throwable $e) {
            error($e);
        }
    }

    public static function confirm($input) {
        global $pdo;

        $email = $input["email"] ?? null;
        $order_id = $input["order_id"] ?? null;
        $user = User::isAdmin($email);
        if (!$user) return sendResp(["error" => "User is not admin"], 401);
        if ($order_id === null) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $stmt = $pdo->prepare(
                "UPDATE projekt.orders
                SET confirmed = TRUE
                WHERE id = :order_id"
            );

            $stmt->execute(["order_id" => $order_id]);

            return sendResp(["success" => "Order confirmed!"]);
        } catch (Throwable $e) {
            error($e);
        }
    }

    public static function create($input) {
        global $pdo;

        $email = $input["email"] ?? null;
        $date = $input["date"] ?? null;
        $products = $input["products"] ?? null;

        if (!$email || !$date || !$products) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $pdo->beginTransaction();

            $create_order_stmt = $pdo->prepare(
                "INSERT INTO projekt.orders (placed_by, date)
                VALUES (:placed_by, :date)
                RETURNING *"
            );
            $create_order_stmt->execute([
                "placed_by" => $email,
                "date" => $date
            ]);
            $created_order = $create_order_stmt->fetch(PDO::FETCH_ASSOC);

            foreach($products as $product) {
                $quantity_check_stmt = $pdo->prepare(
                    "UPDATE projekt.product
                    SET quantity = quantity - :amount
                    WHERE id = :product_id
                    AND quantity >= :amount"
                );
                $quantity_check_stmt->execute([
                    "amount" => $product["amount"],
                    "product_id" => $product["product_id"]
                ]);
                if ($quantity_check_stmt->rowCount() === 0) {
                    $pdo->rollBack();
                    return sendResp(["error" => "Amount of product " . $product["product_id"] . " larger than quantity in stock"]);
                }

                $order_product_stmt = $pdo->prepare(
                    "INSERT INTO projekt.order_product (
                    order_nr, product_id, amount, discount, price)
                    VALUES (:order_id, :product_id, :amount, :discount, :price)"
                );
                $execute_arr = [
                    "order_id" => $created_order["id"],
                    "product_id" => $product["product_id"],
                    "amount" => $product["amount"],
                    "price" => $product["final_price"]
                ];
                $execute_arr["discount"] = $product["discount"]["discount_period_id"] ?? null;
                $order_product_stmt->execute($execute_arr);
            }

            $pdo->commit();
            return sendResp(["success" => "Order successfully created"]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            error($e);
        }
    }

    public static function delete($input) {
        global $pdo;

        $email = $input["email"] ?? null;
        $order_id = $input["order_id"] ?? null;
        if (!$email || !$order_id) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $pdo->beginTransaction();

            $order_stmt = $pdo->prepare("SELECT * FROM projekt.orders WHERE id = :order_id");
            $order_stmt->execute(["order_id" => $order_id]);
            $order = $order_stmt->fetch(PDO::FETCH_ASSOC);
            if ($order["placed_by"] !== $email) {
                $pdo->rollBack();
                return sendResp(["error" => "User is not the order creator"], 401);
            }

            $order_products_stmt = $pdo->prepare(
                "SELECT * FROM projekt.order_product
                WHERE order_nr = :order_id"
            );
            $order_products_stmt->execute(["order_id" => $order_id]);
            $order_products = $order_products_stmt->fetchAll(PDO::FETCH_ASSOC);

            foreach($order_products as $op) {
                $product_quantity_stmt = $pdo->prepare(
                    "UPDATE projekt.product
                    SET quantity = quantity + :amount
                    WHERE id = :product_id"
                );
                $product_quantity_stmt->execute([
                    "amount" => $op["amount"],
                    "product_id" => $op["product_id"]
                ]);
            }

            $delete_order_stmt = $pdo->prepare(
                "DELETE FROM projekt.orders
                WHERE id = :order_id
                AND confirmed = FALSE"
            );
            $delete_order_stmt->execute(["order_id" => $order_id]);

            if ($delete_order_stmt->rowCount() === 0) {
                $pdo->rollBack();
                return sendResp(["error" => "Could not delete order, either doesnt exist or is confirmed"], 404);
            }

            $pdo->commit();
            return sendResp(["success" => "Order successfully deleted!"]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            error($e);
        }
    }

    public static function unconfirmed() {
        global $pdo;

        try {
            $stmt = $pdo->prepare(
                "SELECT o.id AS order_id,
                o.date AS date,
                o.confirmed AS confirmed,
                c.email AS placed_by,
                op.amount AS amount,
                op.discount AS discount_period_id,
                op.price AS price,
                dp.discount_code AS discount_code,
                dp.percentage AS percentage,
                p.id AS product_id,
                pd.product_name AS product_name
                FROM projekt.orders AS o
                JOIN projekt.customer AS c ON c.email = o.placed_by
                JOIN projekt.order_product AS op ON op.order_nr = o.id
                LEFT JOIN projekt.discount_period AS dp ON dp.id = op.discount
                JOIN projekt.product AS p ON p.id = op.product_id
                JOIN projekt.product_desc AS pd ON pd.id = p.product_desc_id
                WHERE o.confirmed = FALSE"
            );
            $stmt->execute();
            $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return sendResp($orders);
        } catch (Throwable $e) {
            error($e);
        }
    }

    public static function user($params) {
        global $pdo;
        $email = $params["email"] ?? null;
        if (!$email) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $stmt = $pdo->prepare(
                "SELECT o.id AS order_id,
                o.date AS date,
                o.placed_by AS placed_by,
                o.confirmed AS confirmed,
                op.amount AS amount,
                op.discount AS discount_period_id,
                op.price AS price,
                dp.discount_code AS discount_code,
                dp.percentage AS percentage,
                p.product_code AS product_code,
                pd.product_name AS product_name
                FROM projekt.orders AS o
                JOIN projekt.order_product AS op ON o.id = op.order_nr
                LEFT JOIN projekt.discount_period AS dp ON dp.id = op.discount
                JOIN projekt.product AS p ON op.product_id = p.id
                JOIN projekt.product_desc AS pd ON p.product_desc_id = pd.id
                WHERE o.placed_by = :email"
            );
            $stmt->execute(["email" => $email]);
            $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return sendResp($orders);
        } catch (Throwable $e) {
            error($e);
        }
    }
}

class Product {
    public static function add($input) {
        global $pdo;
        $email = $input["email"] ?? null;
        if (!$email) return sendResp(["error" => "Missing email attribute"], 400);
        $user = User::isAdmin($email);
        if (!$user) return sendResp(["error" => "User is not admin"], 401);

        $code = $input["code"] ?? null;
        $name = $input["name"] ?? null;
        $desc = $input["desc"] ?? null;
        $quantity = $input["quantity"] ?? null;
        $basePrice = $input["basePrice"] ?? null;
        $supplier = $input["supplier"] ?? null;

        if (!$code || !$name || !$desc || $quantity === null || $basePrice === null || !$supplier) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $pdo->beginTransaction();

            $prod_desc = $pdo->prepare(
                "INSERT INTO projekt.product_desc (product_name, product_description)
                VALUES (:name, :desc)
                RETURNING *"
            );

            $prod_desc->execute([
                "name" => $name,
                "desc" => $desc
            ]);

            $created = $prod_desc->fetch(PDO::FETCH_ASSOC);
            $prod_desc_id = $created["id"];

            $product = $pdo->prepare(
                "INSERT INTO projekt.product (quantity, base_price, product_desc_id, supplier, product_code)
                VALUES (:quantity, :base_price, :product_desc_id, :supplier, :code)"
            );

            $product->execute([
                "quantity" => $quantity,
                "base_price" => $basePrice,
                "product_desc_id" => $prod_desc_id,
                "supplier" => $supplier,
                "code" => $code
            ]);

            $pdo->commit();

            return sendResp(["success" => "Product added"], 200);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            error($e);
        }
    }

    public static function all() {
        global $pdo;

        try {
            $stmt = $pdo->prepare(
                "SELECT p.id AS product_id,
                p.quantity AS quantity,
                p.base_price AS base_price,
                p.product_code AS product_code,
                pd.product_name AS product_name,
                pd.product_description AS product_description,
                s.supplier_name AS supplier
                FROM projekt.product AS p
                JOIN projekt.product_desc AS pd ON p.product_desc_id = pd.id
                JOIN projekt.supplier AS s ON p.supplier = s.id"
            );

            $stmt->execute();

            $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return sendResp($products, 200);
        } catch (Throwable $e) {
            error($e);
        }
    }

    public static function delete($input) {
        global $pdo;

        $email = $input["email"] ?? null;
        $product_id = $input["product_id"] ?? null;
        if (!$email || !$product_id) return sendResp(["error" => "Missing attributes"], 400);

        $user = User::isAdmin($email);
        if (!$user) return sendResp(["error" => "User is not admin"], 401);

        try {
            $pdo->beginTransaction();

            $productStmt = $pdo->prepare("SELECT * FROM projekt.product WHERE id = :id");
            $productStmt->execute(["id" => $product_id]);
            $product = $productStmt->fetch(PDO::FETCH_ASSOC);
            if (!$product) {
                $pdo->rollBack();
                return sendResp(["error" => "Product does not exist"], 404);
            }

            $order_product_stmt = $pdo->prepare(
                "SELECT 1 FROM projekt.order_product WHERE product_id = :id LIMIT 1"
            );
            $order_product_stmt->execute(["id" => $product_id]);
            $order_product = $order_product_stmt->fetchAll(PDO::FETCH_ASSOC);
            if (count($order_product) > 0) {
                $pdo->rollBack();
                return sendResp(["error" => "Product in order, cant be deleted"], 403);
            }

            $deleteProduct = $pdo->prepare("DELETE FROM projekt.product WHERE id = :id");
            $deleteProduct->execute(["id" => $product_id]);
            if ($deleteProduct->rowCount() === 0) {
                $pdo->rollBack();
                return sendResp(["error" => "No rows deleted"], 400);
            }
            $pdo->commit();

            return sendResp(["success" => "Product deleted"]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            error($e);
        }
    }

    public static function search($params) {
        global $pdo;

        $sql = "SELECT p.id AS product_id,
                p.quantity AS quantity,
                p.base_price AS base_price,
                p.product_code AS product_code,
                pd.product_name AS product_name,
                pd.product_description AS product_description,
                s.supplier_name AS supplier
                FROM projekt.product AS p
                JOIN projekt.product_desc AS pd ON p.product_desc_id = pd.id
                JOIN projekt.supplier AS s ON p.supplier = s.id
                WHERE 1=1";

        if (!empty($params["name"])) {
            $sql .= " AND pd.product_name ILIKE :name";
            $params["name"] = "%" . $params["name"] . "%";
        }

        if (!empty($params["code"])) {
            $sql .= " AND p.product_code ILIKE :code";
            $params["code"] = "%" . $params["code"] . "%";
        }

        if (!empty($params["supplier"])) {
            $sql .= " AND s.supplier_name ILIKE :supplier";
            $params["supplier"] = "%" . $params["supplier"] . "%";
        }

        try {
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
            return sendResp($products);
        } catch (Throwable $e) {
            error($e);
        }
    }

    public static function quantity($input) {
        global $pdo;

        $email = $input["email"] ?? null;
        $product_id = $input["product"] ?? null;
        $decrease = $input["decrease"] ?? null;
        $increase = $input["increase"] ?? null;

        if (!$email || !$product_id) return sendResp(["error" => "Missing attributes"], 400);
        if ($decrease < 0 || $increase < 0) return sendResp(["error" => "Decrease or increase was a negative number"], 400);

        $user = User::isAdmin($email);
        if (!$user) return sendResp(["error" => "User is not admin"], 401);

        try {
            $pdo->beginTransaction();

            if ($decrease) {
                $stmt = $pdo->prepare(
                    "UPDATE projekt.product
                    SET quantity = quantity - :decrease
                    WHERE id = :product_id
                    AND quantity >= :decrease"
                );

                $stmt->execute([
                    "decrease" => $decrease,
                    "product_id" => $product_id
                ]);

                if ($stmt->rowCount() === 0) throw new Exception("Quantity went negative");
            }

            if ($increase) {
                $stmt = $pdo->prepare(
                    "UPDATE projekt.product
                    SET quantity = quantity + :increase
                    WHERE id = :product_id"
                );

                $stmt->execute([
                    "increase" => $increase,
                    "product_id" => $product_id
                ]);
            }

            $pdo->commit();
            return sendResp(["success" => "Quantities changed"]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            error($e);
        }
    }
}

function sendResp($data, $code = 200) {
    header("Content-Type: application/json");
    http_response_code($code);
    echo json_encode($data);
    exit();
}

class Supplier {
    public static function all() {
        global $pdo;

        try {
            $stmt = $pdo->prepare(
                "SELECT * FROM projekt.supplier"
            );

            $stmt->execute();

            $suppliers = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return sendResp($suppliers, 200);
        } catch (Throwable $e) {
            error($e);
        }
    }
}

class User {
    public static function byEmail($email) {
        global $pdo;

        try {
            $stmt = $pdo->prepare(
                "SELECT * FROM projekt.customer WHERE email = :email"
            );

            $stmt->execute([
                "email" => $email
            ]);

            $user = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$user) throw new Exception("User not found");

            return $user;
        } catch (Throwable $e) {
            $msg = $e->getMessage();
            if ($msg === "User not found") return sendResp(["error" => $msg], 404);
            error($e);
        }
    }

    public static function isAdmin($email) {
        try {
            $user = self::byEmail($email);
            if ($user["admin"] === true || $user["admin"] === "t") return true;
            else return false;
        } catch (Throwable $e) {
            if ($e->getMessage() === "User not found") return sendResp(["error" => $e->getMessage()], 404);
            error($e);
        }
    }

    public static function logIn($params) {
        global $pdo;
        $email = $params["email"] ?? null;
        $password = $params["password"] ?? null;

        if (!$email || !$password) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $stmt = $pdo->prepare(
                "SELECT * FROM projekt.customer WHERE email = :email AND password = :password"
            );

            $stmt->execute([
                "email" => $email,
                "password" => $password
            ]);

            $user = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$user) throw new Exception("User not found");

            unset($user["password"]);
            return sendResp($user, 200);
        } catch (Throwable $e) {
            $msg = $e->getMessage();
            if ($msg === "User not found") return sendResp(["error" => $msg], 404);
            else if ($msg === "Missing attributes") return sendResp(["error" => $msg], 400);
            error($e);
        }
    }

    public static function register($input) {
        global $pdo;
        $firstname = $input["firstname"] ?? null;
        $lastname = $input["lastname"] ?? null;
        $email = $input["email"] ?? null;
        $address = $input["address"] ?? null;
        $city = $input["city"] ?? null;
        $country = $input["country"] ?? null;
        $phoneNr = $input["phoneNr"] ?? null;
        $password = $input["password"] ?? null;

        if (!$firstname || !$lastname || !$email || !$address || !$city || !$country || !$phoneNr || !$password) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $stmt = $pdo->prepare(
                "INSERT INTO projekt.customer (
                    firstname, 
                    lastname,
                    email,
                    address,
                    city,
                    country,
                    phone_nr,
                    password 
                ) 
                VALUES (
                    :firstname, 
                    :lastname,
                    :email,
                    :address,
                    :city,
                    :country,
                    :phone_nr,
                    :password
                )"
            );

            $stmt->execute([
                "firstname" => $firstname,
                "lastname" => $lastname,
                "email" => $email,
                "address" => $address,
                "city" => $city,
                "country" => $country,
                "phone_nr" => $phoneNr,
                "password" => $password
            ]);

            return sendResp(["success" => "User created"], 201);
        } catch (Throwable $e) {
            $msg = $e->getMessage();
            if ($msg === "User not found") return sendResp(["error" => $msg], 404);
            else if ($msg === "Missing attributes") return sendResp(["error" => $msg], 400);
            error($e);
        }
    }
}