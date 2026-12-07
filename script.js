(function(){
  var $ = function(id){return document.getElementById(id)};
  var bg = [document.querySelector('.top'), $('home'), $('lobby')];
  function lock(on){ bg.forEach(function(el){ on ? el.setAttribute('inert','') : el.removeAttribute('inert'); }); }
  lock(true);
  $('gate-yes').focus();
  $('gate-yes').onclick = function(){ $('gate').classList.add('hidden'); lock(false); };
  $('gate-no').onclick = function(){ $('gate-main').classList.add('hidden'); $('gate-denied').classList.remove('hidden'); };

  var mode = 'login', START = 10000, currentUser = null, selectedGame = '';
  function fmt(n){ return Number(n).toLocaleString('hu-HU').replace(/\u00a0/g, ' '); }
  function error(t, ids){
    $('err').textContent = t;
    ['user','pass','pass2'].forEach(function(i){ $(i).removeAttribute('aria-invalid'); });
    (ids||[]).forEach(function(i){ $(i).setAttribute('aria-invalid','true'); });
  }
  function setMode(m){
    mode = m; var reg = m === 'reg';
    $('tab-login').setAttribute('aria-selected', String(!reg));
    $('tab-reg').setAttribute('aria-selected', String(reg));
    $('regOnly').classList.toggle('hidden', !reg);
    $('title').textContent = reg ? 'Csatlakozz az asztalhoz' : 'Üdv újra!';
    $('sub').textContent = reg ? 'Regisztrálj, és kapsz ' + fmt(START) + ' induló zsetont.' : 'Lépj be, és folytasd, ahol abbahagytad.';
    $('submit').textContent = reg ? 'Fiók létrehozása' : 'Belépés az asztalhoz';
    $('pass').autocomplete = reg ? 'new-password' : 'current-password';
    error('');
  }
  async function request(action, data){
    var response = await fetch('api.php?action=' + encodeURIComponent(action), {
      method: data ? 'POST' : 'GET',
      headers: data ? {'Content-Type':'application/json'} : {},
      credentials: 'same-origin',
      body: data ? JSON.stringify(data) : undefined
    });
    var result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || 'Hiba történt.');
    return result;
  }

  // Játékterem: user = bejelentkezett fiók, null = vendég (10 000 helyi zseton, nem mentődik)
  function openLobby(user){
    currentUser = user || null;
    var guest = !currentUser;
    $('who').textContent = guest ? 'Vendég' : currentUser.username;
    $('top-bal').textContent = fmt(guest ? START : currentUser.balance);
    $('pill').classList.remove('hidden');
    $('to-auth').classList.toggle('hidden', !guest);
    $('logout').classList.toggle('hidden', guest);
    $('lobby-sub').textContent = guest
      ? 'Vendégként játszol: az egyenleged nem mentődik. Regisztrálj, hogy megmaradjon.'
      : 'Sok sikert! Az egyenleged a fiókodhoz tartozik.';
    document.body.classList.add('lobby-open');
    $('lobby').classList.remove('hidden');
    resetSelection();
    window.scrollTo(0, 0);
  }
  function openHome(){
    document.body.classList.remove('lobby-open');
    $('lobby').classList.add('hidden');
    ['pill','to-auth','logout'].forEach(function(i){ $(i).classList.add('hidden'); });
    window.scrollTo(0, 0);
  }
  function resetSelection(){
    selectedGame = '';
    $('selection-message').textContent = 'Válassz egy játékot a folytatáshoz.';
    $('select-game').disabled = true;
    document.querySelectorAll('.game-card').forEach(function(c){ c.setAttribute('aria-pressed','false'); });
  }

  $('guest-go').onclick = function(){ openLobby(null); };
  $('guest-go2').onclick = function(){ openLobby(null); };
  $('to-auth').onclick = function(){ openHome(); $('user').focus(); };
  $('logo').onclick = function(){ currentUser ? openLobby(currentUser) : openHome(); };

  $('tab-login').onclick = function(){ setMode('login'); };
  $('tab-reg').onclick = function(){ setMode('reg'); };
  $('eye').onclick = function(){
    var show = $('pass').type === 'password';
    $('pass').type = show ? 'text' : 'password';
    $('eye').textContent = show ? 'Elrejt' : 'Mutat';
    $('eye').setAttribute('aria-label', show ? 'Jelszó elrejtése' : 'Jelszó megjelenítése');
  };

  $('form').addEventListener('submit', async function(e){
    e.preventDefault();
    var name = $('user').value.trim(), pass = $('pass').value;
    if(name.length < 3) return error('A felhasználónév legalább 3 karakter legyen.', ['user']);
    if(!/^[\p{L}\p{N}_.-]+$/u.test(name)) return error('A felhasználónév csak betűt, számot, pontot, kötőjelet és alsó vonalat tartalmazhat.', ['user']);
    if(pass.length < 6) return error('A jelszó legalább 6 karakter legyen.', ['pass']);
    $('submit').disabled = true;
    try {
      var result;
      if(mode === 'reg'){
        if(pass !== $('pass2').value) throw new Error('A két jelszó nem egyezik.');
        if(!$('age').checked) throw new Error('A regisztrációhoz jelöld be a 18+ feltételt.');
        result = await request('register', {username:name, password:pass, password2:$('pass2').value, ageAccepted:$('age').checked});
      } else {
        result = await request('login', {username:name, password:pass});
      }
      $('form').reset();
      error('');
      openLobby(result.user);
    } catch(err) {
      error(err.message, ['user','pass']);
    } finally {
      $('submit').disabled = false;
    }
  });

  document.querySelectorAll('.game-card').forEach(function(card){
    card.onclick = function(){
      selectedGame = card.getAttribute('data-game');
      document.querySelectorAll('.game-card').forEach(function(item){ item.setAttribute('aria-pressed', String(item === card)); });
      $('selection-message').textContent = selectedGame + ' kiválasztva. A játék még nincs elindítható állapotban.';
      $('select-game').disabled = false;
    };
  });
  $('select-game').onclick = function(){
    if(!selectedGame) return;
    $('selection-message').textContent = selectedGame + ' lett kiválasztva. A játékmenetet külön lépésben fogjuk elkészíteni.';
  };

  $('logout').onclick = async function(){
    try { await request('logout', {}); } catch(err) { $('selection-message').textContent = err.message; return; }
    currentUser = null;
    openHome();
    setMode('login');
    $('user').focus();
  };

  // Ha már van aktív PHP-munkamenet, egyenesen a játékterembe lépünk.
  request('me').then(function(r){ if(r.user) openLobby(r.user); }).catch(function(err){ console.error(err); });
})();
