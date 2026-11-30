ZSETHONHAZ – PHP + MySQL verzió

TELEPÍTÉS XAMPP-BAN
1. Másold a "remek 0.2" mappát a C:\xampp\htdocs\ mappába.
2. Indítsd el az Apache és MySQL szolgáltatást a XAMPP Control Panelben.
3. Nyisd meg: http://localhost/phpmyadmin
4. Importáld a remek 0.2/db.sql fájlt. Ez létrehozza a zsetonhaz adatbázist és a users táblát.
5. Ha a MySQL root felhasználónak van jelszava, módosítsd a remek 0.2/config.php DB_PASS értékét.
6. Nyisd meg: http://localhost/remek%200.2/

FONTOS
- Ne a HTML fájlt nyisd meg dupla kattintással, hanem localhoston keresztül.
- A regisztráció és belépés a api.php fájlon keresztül működik.
- A jelszavakat a PHP password_hash() függvénye tárolja, nem sima szövegként.
- A bejelentkezést PHP session kezeli.
- Az induló egyenleg 10 000 virtuális zseton.
- A zsetonok kizárólag játékpénzek, nincs pénzbeli értékük.
