<?php 

require_once __DIR__ . "/connection.php";

class Add {
    public static function product($input) {
        global $pdo;
        $email = $input["email"] ?? null;
        if (!$email) return sendResp(["error" => "Missing email attribute"], 400);
        $user = User::byEmail($email);
        if ($user["admin"] === 0) return sendResp(["error" => "User is not admin"], 401);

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
                "INSERT INTO projekt.product_desc (product_name, product_description, product_code)
                VALUES (:name, :desc, :code)
                RETURNING *"
            );

            $prod_desc->execute([
                "code" => $code,
                "name" => $name,
                "desc" => $desc
            ]);

            $created = $prod_desc->fetch(PDO::FETCH_ASSOC);
            $prod_desc_id = $created["id"];

            $product = $pdo->prepare(
                "INSERT INTO projekt.product (quantity, base_price, product_desc_id, supplier)
                VALUES (:quantity, :base_price, :product_desc_id, :supplier)"
            );

            $product->execute([
                "quantity" => $quantity,
                "base_price" => $basePrice,
                "product_desc_id" => $prod_desc_id,
                "supplier" => $supplier
            ]);

            $pdo->commit();

            return sendResp(["success" => "Product added"], 200);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            error_log($e->getMessage());
            return sendResp(["error" => "Connection error"], 500);
        }
    }

    public static function supplier($input) {
        global $pdo;
        $email = $input["email"] ?? null;
        if (!$email) return sendResp(["error" => "Missing email attribute"], 400);
        $user = User::byEmail($email);
        if ($user["admin"] === 0) return sendResp(["error" => "User is not admin"], 401);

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
            error_log($e->getMessage());
            return sendResp(["error" => "Connection error"], 500);
        }
    }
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
            return sendResp(["error" => "Connection error"], 500);
        }
    }

    public static function set($input) {
        global $pdo;

        $email = $input["email"] ?? null;
        $date = $input["date"] ?? null;
        if (!$date || !$email) return sendResp(["error" => "Missing attributes"], 400);

        $user = User::byEmail($email);
        if ($user["admin"] === 0) return sendResp(["error" => "User is not admin"], 401);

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
            error_log($e->getMessage());
            return sendResp(["error" => "Connection error"], 500);
        }
    }
}

function CORS() {
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Headers: *");
    header("Access-Control-Allow-Methods: *");
}

class Product {
    public static function all() {
        global $pdo;

        try {
            $stmt = $pdo->prepare(
                "SELECT * FROM projekt.product AS p
                JOIN projekt.product_desc AS pd
                ON p.product_desc_id = pd.id"
            );

            $stmt->execute();

            $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return sendResp($products, 200);
        } catch (Throwable $e) {
            error_log($e->getMessage());
            return sendResp(["error" => "Connection error"], 500);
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

        $user = User::byEmail($email);
        if ($user["admin"] === 0) return sendResp(["error" => "User is not admin"], 401);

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
            error_log($e->getMessage());
            return sendResp(["error" => "Connection error"], 500);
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
            error_log($e->getMessage());
            return sendResp(["error" => "Connection error"], 500);
        }
    }
}

class User {
    public static function byEmail($email) {
        global $pdo;

        try {
            $stmt = $pdo->prepare(
                "SELECT * FROM projekt.user WHERE email = :email"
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

            error_log($e->getMessage());
            return sendResp(["error" => "Connection error"], 500);
        }
    }

    public static function logIn($params) {
        global $pdo;
        $email = $params["email"] ?? null;
        $password = $params["password"] ?? null;

        if (!$email || !$password) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $stmt = $pdo->prepare(
                "SELECT * FROM projekt.user WHERE email = :email AND password = :password"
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

            error_log($e->getMessage());
            return sendResp(["error" => "Connection error"], 500);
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
                "INSERT INTO projekt.user (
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

            error_log($e->getMessage());
            return sendResp(["error" => "Connection error"], 500);
        }
    }
}