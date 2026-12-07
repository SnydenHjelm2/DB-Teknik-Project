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
        $type = $input["type"] ?? null;
        $quantity = $input["quantity"] ?? null;
        $basePrice = $input["basePrice"] ?? null;
        $supplier = $input["supplier"] ?? null;

        if (!$code || !$name || !$type || !$quantity || !$basePrice || !$supplier) return sendResp(["error" => "Missing attributes"], 400);

        try {
            $stmt = $pdo->prepare(
                "INSERT INTO projekt.product (code, name, type, quantity, base_price, supplier)
                VALUES (:code, :name, :type, :quantity, :base_price, :supplier)"
            );

            $stmt->execute([
                "code" => $code,
                "name" => $name,
                "type" => $type,
                "quantity" => $quantity,
                "base_price" => $basePrice,
                "supplier" => $supplier
            ]);

            return sendResp(["success" => "Product added"], 200);
        } catch (Throwable $e) {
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

function CORS() {
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Headers: *");
    header("Access-Control-Allow-Methods: *");
}

function sendResp($data, $code = 200) {
    header("Content-Type: application/json");
    http_response_code($code);
    echo json_encode($data);
    exit();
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