(function(){
  var app=document.getElementById('app');
  var NAMES=CASAL.nomes;
  var params=new URLSearchParams(location.search);
  var room=(params.get('sala')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
  var me=null, solo=false, online=false, peerSeen=false, step=0, turn="a", started=false;
  var picks={a:{},b:{}};

  function key(){ return 'nossa-historia:'+CASAL.id+':'+(solo?'solo':room+':'+me); }
  function save(){ try{ localStorage.setItem(key(),JSON.stringify({step:step,picks:picks})); }catch(e){} }
  function load(){ try{ var d=JSON.parse(localStorage.getItem(key())); if(d){ step=d.step; picks=d.picks; } }catch(e){} }
  function other(){ return me==="a"?"b":"a"; }
  function show(html){ app.innerHTML=html; window.scrollTo(0,0); }
  function on(sel,fn){ app.querySelectorAll(sel).forEach(function(el){ el.onclick=function(){ fn(el); }; }); }

  /* ---------- carta ---------- */
  function letter(){
    show('<p class="script">chegou uma carta</p><h1>Nossa <em>História</em></h1>'+
      '<div class="letterbox" id="box">'+
      '<img class="pet a" src="assets/urso.webp" alt=""><img class="pet b" src="assets/coelho.webp" alt="">'+
      '<button class="envbtn" id="env" aria-label="Abrir a carta"><img src="assets/envelope-fechado.webp" alt="Envelope com lacre de coração"></button>'+
      '<div class="paper">'+CASAL.papel+'</div>'+
      '<img class="pet c" src="assets/gatinho.webp" alt=""><img class="pet d" src="assets/cachorrinho.webp" alt=""></div>'+
      '<div id="after"><p class="muted">toque no lacre para abrir</p></div>');
    var env=document.getElementById('env');
    env.onclick=function(){
      env.onclick=null;
      env.querySelector('img').src='assets/envelope-aberto.webp';
      document.getElementById('box').classList.add('open');
      document.getElementById('after').innerHTML='<button class="btn main" id="go">Começar</button>';
      document.getElementById('go').onclick=lobby;
    };
  }

  /* ---------- sala ---------- */
  function lobby(){
    show('<div class="stage">'+scene('festa','lado')+'</div><h2 style="margin-top:14px">Quem é você?</h2>'+
      '<button class="btn main" data-who="a">Sou '+NAMES.a+'</button><button class="btn main" data-who="b">Sou '+NAMES.b+'</button>'+
      (room?'<p class="script">sala '+room+'</p>':'<input id="code" maxlength="8" placeholder="CÓDIGO" aria-label="Código da sala (deixe vazio para criar uma)"><p class="muted">Deixe vazio para criar uma sala nova.</p>')+
      '<button class="btn" id="solo">Jogar os dois num celular só</button>');
    on('[data-who]',function(b){
      me=b.dataset.who;
      if(!room){
        var typed=document.getElementById('code').value.toUpperCase().replace(/[^A-Z0-9]/g,'');
        room=typed||Array.from(crypto.getRandomValues(new Uint8Array(5)),function(n){return "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n%32];}).join('');
      }
      history.replaceState(null,'','?sala='+room);
      load(); started=true;
      NET.start(CASAL.id+"-"+room,receive,function(ok){ online=ok; if(ok) sync(true); toast(); });
      render();
    });
    on('#solo',function(){ solo=true; started=true; load(); render(); });
  }

  /* ---------- sincronia ---------- */
  function sync(hello){ if(!solo) NET.send({who:me,picks:picks[me],hello:!!hello}); }
  function receive(d){
    if(!d || (d.who!=="a" && d.who!=="b") || d.who===me) return;
    var before=JSON.stringify(picks[d.who]), first=!peerSeen; peerSeen=true;
    for(var i in d.picks){ var v=d.picks[i]; if(CHAPTERS[i] && CHAPTERS[i].opts[v]) picks[d.who][i]=v; }
    save();
    if(d.hello) sync(false);
    if(JSON.stringify(picks[d.who])!==before || first) render();
  }
  function toast(){
    var t=document.getElementById('net'); if(!t) return;
    t.textContent = !online ? 'conectando…' : (peerSeen ? NAMES[other()]+' está na sala ♥' : 'esperando '+NAMES[other()]+' entrar');
  }

  /* ---------- jogo ---------- */
  function score(upto){
    var m={carinho:0,risada:0,aventura:0,grana:10}, match=0;
    for(var i=0;i<upto;i++){
      var a=picks.a[i], b=picks.b[i]; if(a==null||b==null) continue;
      [a,b].forEach(function(v){ var p=CHAPTERS[i].opts[v][1]; for(var k in p) m[k]+=p[k]; });
      if(a===b){ match++; m.carinho+=3; }
    }
    return {m:m,match:match};
  }
  function header(){
    var s=score(step+(both(step)?1:0)).m;
    return '<div class="bar">'+CHAPTERS.map(function(c,i){return '<i class="'+(i<=step?'on':'')+'"></i>';}).join('')+'</div>'+
      '<div class="meters"><div><b>'+s.carinho+'</b>❤️ carinho</div><div><b>'+s.risada+'</b>😂 risada</div><div><b>'+s.aventura+'</b>🗺️ aventura</div><div><b>'+s.grana+'</b>💰 grana</div></div>';
  }
  function both(i){ return picks.a[i]!=null && picks.b[i]!=null; }
  function invite(){
    if(solo || peerSeen) return '';
    return '<button class="btn" id="invite">Chamar '+NAMES[other()]+' (sala '+room+')</button>';
  }
  function render(){
    if(!started) return;
    if(step>=CHAPTERS.length) return ending();
    var c=CHAPTERS[step], who=solo?(picks.a[step]==null?"a":"b"):me;
    var done=both(step);
    var html=header()+'<p class="script">'+c.tag+'</p><h2>'+c.title+'</h2>'+
      '<div class="stage" style="margin-top:8px">'+scene(c.scene, done&&picks.a[step]===picks.b[step]?'abraco':c.pose, c.say, app.dataset.step!==String(step))+'</div>'+
      '<p class="story">'+c.story+'</p>';
    if(done){
      var same=picks.a[step]===picks.b[step];
      html+='<h2>'+(same?'Combinaram! 💞':'Cada um lembra de um jeito 😂')+'</h2><div class="picks">'+
        ['a','b'].map(function(p){return '<div><small>'+NAMES[p]+'</small>'+c.opts[picks[p][step]][0]+'</div>';}).join('')+'</div>'+
        (c.photo?'<div class="polaroid"><img onerror="this.parentNode.remove()" src="'+c.photo+'" alt="Foto nossa deste momento"></div>':'')+
        '<button class="btn main" id="next">'+(step+1<CHAPTERS.length?'Próximo capítulo':'Ver o nosso final')+'</button>';
    }else if(picks[who][step]!=null){
      html+='<p class="pulse">Você escolheu. Esperando '+NAMES[other()]+'…</p>';
    }else if(solo && who!==turn){
      html+='<p>Passe o celular para <b>'+NAMES[who]+'</b>, sem espiar!</p><button class="btn main" id="ready">Sou '+NAMES[who]+', pode mostrar</button>';
    }else{
      html+='<p><b>'+(solo?NAMES[who]+': ':'')+c.q+'</b></p>'+c.opts.map(function(o,i){return '<button class="btn" data-opt="'+i+'">'+o[0]+'</button>';}).join('');
    }
    html+=invite()+(solo?'':'<p class="toast" id="net" aria-live="polite"></p>');
    var y=window.scrollY, same_=app.dataset.step===String(step);
    show(html); app.dataset.step=step; if(same_) window.scrollTo(0,y);
    toast();
    on('[data-opt]',function(b){ picks[who][step]=+b.dataset.opt; save(); sync(false); render(); });
    on('#ready',function(){ turn=who; render(); });
    on('#next',function(){ step++; turn="a"; save(); render(); });
    on('#invite',function(){
      var text='Entra na nossa história ♥ '+location.href;
      if(navigator.share) navigator.share({text:text}).catch(function(){});
      else window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');
    });
  }

  function ending(){
    var s=score(CHAPTERS.length), plans=CHAPTERS.map(function(c,i){
      if(!c.future || !both(i)) return '';
      var a=c.opts[picks.a[i]][0], b=c.opts[picks.b[i]][0];
      return '<p><b>'+c.title+':</b> '+(a===b?a:a+' ou '+b+' <span class="muted">(vão ter que negociar)</span>')+'</p>';
    }).join('');
    show('<p class="script">fim da primeira temporada</p><h2>Vocês combinaram em '+s.match+' de '+CHAPTERS.length+'</h2>'+
      '<div class="stage" style="margin:12px 0">'+scene('festa','abraco')+'</div>'+plans+
      (CASAL.fotoFinal?'<div class="polaroid"><img onerror="this.parentNode.remove()" src="'+CASAL.fotoFinal+'" alt="Nós dois"></div>':'')+
      CASAL.cartaFinal.map(function(t){return '<p class="story">'+t+'</p>';}).join('')+
      '<p class="script">'+CASAL.assinatura+'</p><button class="btn" id="again">Jogar de novo</button>');
    on('#again',function(){
      /* sala nova: senão o outro celular devolve as escolhas antigas */
      try{ localStorage.removeItem(key()); }catch(e){}
      location.href=location.pathname;
    });
  }

  letter();
})();
