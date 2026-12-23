<?php

require_once __DIR__ . "/methods.php";

CORS();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$url = parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH);
$method = $_SERVER["REQUEST_METHOD"];

switch ($method) {
    case "GET":
        $params = $_GET;
        switch ($url) {
            case "/date":
                Date::get();
                break;

            case "/discounts":
                Discount::all();
                break;

            case "/discounts/date":
                Discount::date($params);
                break;

            case "/discounts/history":
                Discount::history();
                break;

            case "/log-in":
                User::logIn($params);
                break;

            case "/orders":
                Order::all();
                break;

            case "/orders/unconfirmed":
                Order::unconfirmed();
                break;

            case "/orders/user":
                Order::user($params);
                break;

            case "/products":
                Product::all();
                break;

            case "/products/search":
                Product::search($params);
                break;

            case "/suppliers":
                Supplier::all();
                break;
        }
        break;

    case "POST":
        $input = json_decode(file_get_contents("php://input"), true);
        switch ($url) {
            case "/add/discount":
                Add::discount($input);
                break;

            case "/add/supplier":
                Add::supplier($input);
                break;

            case "/add/product":
                Product::add($input);
                break;

            case "/apply/discount":
                Discount::apply($input);
                break;

            case "/date":
                Date::set($input);
                break;

            case "/orders/confirm":
                Order::confirm($input);
                break;

            case "/orders/create":
                Order::create($input);
                break;

            case "/orders/delete":
                Order::delete($input);
                break;

            case "/register":
                User::register($input);
                break;

            case "/quantity":
                Product::quantity($input);
                break;
        }

    case "DELETE":
        $input = json_decode(file_get_contents("php://input"), true);
        switch($url) {
            case "/delete/product":
                Product::delete($input);
                break;
        }

    default:
        sendResp(["error" => "Bad request"], 400);
        break;
}

sendResp(["error" => "Bad request"], 400);