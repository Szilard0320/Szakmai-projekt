ZSETHONHAZ – TELJES PHP + MYSQL PROJEKT

A csomag tartalma:
- index.html  – belépés, regisztráció és játékterem
- style.css   – teljes megjelenés
- script.js   – kliensoldali működés és API-kapcsolat
- api.php     – regisztráció, belépés, kijelentkezés, munkamenet
- config.php  – adatbázis-kapcsolat beállításai
- db.sql     – adatbázis és users tábla létrehozása

TELEPÍTÉS XAMPP-BAN
1. Csomagold ki a Zsetonhaz_teljes mappát a C:\xampp\htdocs\ mappába.
2. Indítsd el az Apache és MySQL szolgáltatást a XAMPP Control Panelben.
3. Nyisd meg: http://localhost/phpmyadmin
4. Importáld a Zsetonhaz_teljes/db.sql fájlt.
5. Ha a MySQL root felhasználónak van jelszava, módosítsd a config.php DB_PASS értékét.
6. Nyisd meg: http://localhost/Zsetonhaz_teljes/

FONTOS
- Ne az index.html fájlt nyisd meg dupla kattintással, hanem localhoston keresztül.
- A regisztráció és belépés az api.php fájlon keresztül működik.
- A jelszavakat a PHP password_hash() függvénye biztonságos hashként tárolja.
- A bejelentkezést PHP session kezeli.
- Az új felhasználók 10 000 virtuális zsetonnal indulnak.
- A játékteremben jelenleg Blackjack, Rulett és Nyerőgép választható.
- A játékok tényleges játékmenete még nincs elkészítve.
- A zsetonok kizárólag virtuális játékpénzek, nincs pénzbeli értékük.
