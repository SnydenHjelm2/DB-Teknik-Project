# How to run the project: Instructions

## Required programs / extensions

To run this project you will need PHP installed and the pdo_pgsql extension activated (built in PHP extension). This extension is what allows PHP to create a connection to the DB and send SQL statements. 

To download and install PHP visit: [PHP's official website](https://www.php.net/)

To "activate" pdo_pgsql navigate to where your PHP is installed on your computer.

- Look for a file called "php.ini-development.

- Copy this file and rename it to "php.ini". Open the file with any text-editor.

- Search the file for: extension=pdo_pgsql and remove the semicolon (;) before the line and save the file.

- To confirm if it worked, type into your terminal:

```bash
php -m
```

If pdo_pgsql was listed, it worked and you should have the extension activated.

## Start servers

To run the project you need to start atleast two PHP developmental servers. I however recomend starting two, one for the web-server and one for the front-end (website itself). 

- Navigate to the /server directory and type into you terminal:

```bash
php -S localhost:8000 index.php
```

Make sure this server is started on port 8000.

- In a second terminal, navigate to the root of the directory and type:

```bash
php -S localhost:8001
```

For this server you can use any port of your choosing. Port 8000 is reserved for the server. 

You should now be able to visit http://localhost:8001 (or whatever port you chose) in any web broswer and see the project.

# DB Credentials (env file)

I used a env.json file for my DB credentials (easiest way with PHP). env-example.json includes all the variables necessary to run the project. Copy this file and rename it to "env.json" and fill it with the DB credentials. 

# Admin login

To log in to the admin-user use:

- Email: admin@example.com
- Password: admin

NOTE: This is not the DB-admin credentials, only the "admin" for the site, used to test admin the admin controls.