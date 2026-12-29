/* Liga os dois celulares: Supabase Realtime (broadcast). Nada é gravado no banco,
   as escolhas só passam de um celular para o outro. A chave é a pública. */
var NET = (function(){
  var URL_WS = "wss://xxptxcqrehjffeteatck.supabase.co/realtime/v1/websocket?apikey=sb_publishable_ncso1ruNN4X1bE2AwzLAUQ_wUND2f01&vsn=1.0.0";
  var ws, topic, ref=0, beat, retry, onMsg, onStatus, joined=false;

  function raw(t,event,payload){ if(ws && ws.readyState===1) ws.send(JSON.stringify({topic:t,event:event,payload:payload,ref:String(++ref)})); }
  function connect(){
    ws = new WebSocket(URL_WS);
    ws.onopen = function(){
      raw(topic,"phx_join",{config:{broadcast:{self:false,ack:false},presence:{enabled:false},private:false}});
      beat = setInterval(function(){ raw("phoenix","heartbeat",{}); },25000);
    };
    ws.onmessage = function(e){
      var m = JSON.parse(e.data);
      if(m.topic!==topic) return;
      if(m.event==="phx_reply" && !joined && m.payload.status==="ok"){ joined=true; onStatus(true); }
      if(m.event==="broadcast") onMsg(m.payload.payload);
    };
    ws.onclose = function(){ joined=false; clearInterval(beat); onStatus(false); clearTimeout(retry); retry=setTimeout(connect,2000); };
  }
  return {
    start:function(room, message, status){ topic="realtime:nossa-historia-"+room; onMsg=message; onStatus=status; connect(); },
    send:function(data){ if(joined) raw(topic,"broadcast",{type:"broadcast",event:"estado",payload:data}); }
  };
})();
