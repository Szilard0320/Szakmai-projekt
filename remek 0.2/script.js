(function(){
  var $ = function(id){return document.getElementById(id)};

  // Életkor- és figyelmeztető ablak: oldalbetöltéskor mindig megjelenik
  var bg = [document.querySelector(".hero"), document.querySelector("main")];
  function lock(on){ bg.forEach(function(el){ on ? el.setAttribute("inert","") : el.removeAttribute("inert"); }); }
  lock(true);
  $("gate-yes").focus();
  $("gate-yes").onclick = function(){
    $("gate").classList.add("hidden"); lock(false); $("user").focus();
  };
  $("gate-no").onclick = function(){
    $("gate-main").classList.add("hidden"); $("gate-denied").classList.remove("hidden");
  };
  var mode = "login", KEY = "zsetonhaz_users", START = 10000;

  function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ return {}; } }
  function save(u){ try { localStorage.setItem(KEY, JSON.stringify(u)); } catch(e){} }

  // Demó célú hash: éles rendszerben a hitelesítés mindig szerveroldali.
  async function hash(s){
    try{
      var b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
      return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0")}).join("");
    }catch(e){ var h=0; for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))|0} return "f"+h; }
  }
  function fmt(n){ return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g," "); }

  function setMode(m){
    mode = m; var reg = m === "reg";
    $("tab-login").setAttribute("aria-selected", !reg);
    $("tab-reg").setAttribute("aria-selected", reg);
    $("regOnly").classList.toggle("hidden", !reg);
    $("title").textContent = reg ? "Csatlakozz az asztalhoz" : "Üdv újra!";
    $("sub").textContent = reg ? "Regisztrálj, és kapsz " + fmt(START) + " induló zsetont." : "Lépj be, és folytasd, ahol abbahagytad.";
    $("submit").textContent = reg ? "Fiók létrehozása" : "Belépés az asztalhoz";
    $("pass").autocomplete = reg ? "new-password" : "current-password";
    error("");
  }
  function error(t, ids){
    $("err").textContent = t;
    ["user","pass","pass2"].forEach(function(i){ $(i).removeAttribute("aria-invalid"); });
    (ids||[]).forEach(function(i){ $(i).setAttribute("aria-invalid","true"); });
  }
  function showWelcome(name, bal){
    $("auth").classList.add("hidden"); $("welcome").classList.remove("hidden");
    $("hi").textContent = "Üdv, " + name + "!";
    $("bal").textContent = fmt(bal) + " zseton";
    $("msg").textContent = "";
  }

  $("tab-login").onclick = function(){ setMode("login"); };
  $("tab-reg").onclick = function(){ setMode("reg"); };
  $("eye").onclick = function(){
    var show = $("pass").type === "password";
    $("pass").type = show ? "text" : "password";
    $("eye").textContent = show ? "Elrejt" : "Mutat";
    $("eye").setAttribute("aria-label", show ? "Jelszó elrejtése" : "Jelszó megjelenítése");
  };

  $("form").addEventListener("submit", async function(e){
    e.preventDefault();
    var name = $("user").value.trim(), pass = $("pass").value, users = load(), key = name.toLowerCase();
    if(name.length < 3) return error("A felhasználónév legalább 3 karakter legyen.", ["user"]);
    if(!/^[\p{L}\p{N}_.-]+$/u.test(name)) return error("A felhasználónév csak betűt, számot, pontot, kötőjelet és alsó vonalat tartalmazhat.", ["user"]);
    if(pass.length < 6) return error("A jelszó legalább 6 karakter legyen.", ["pass"]);

    if(mode === "reg"){
      if(pass !== $("pass2").value) return error("A két jelszó nem egyezik.", ["pass","pass2"]);
      if(!$("age").checked) return error("A regisztrációhoz jelöld be, hogy elmúltál 18 éves.");
      if(users[key]) return error("Ez a felhasználónév már foglalt. Válassz másikat.", ["user"]);
      users[key] = {name: name, h: await hash(pass), balance: START};
      save(users);
      showWelcome(name, START);
    } else {
      var u = users[key];
      if(!u || u.h !== await hash(pass)) return error("Hibás felhasználónév vagy jelszó. Próbáld újra, vagy regisztrálj.", ["user","pass"]);
      showWelcome(u.name, u.balance);
    }
    $("form").reset();
  });

  $("play").onclick = function(){ $("msg").textContent = "A játékterem hamarosan megnyílik. Ez a demó csak a belépést mutatja."; };
  $("logout").onclick = function(){
    $("welcome").classList.add("hidden"); $("auth").classList.remove("hidden"); setMode("login"); $("user").focus();
  };
})();
