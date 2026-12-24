/* TSUKUMO99 · Single-product mock orders, local to this page. */
(function(){
  "use strict";
  var byId=function(id){return document.getElementById(id);};
  var money=function(n){return "◈"+n;};   // ◈ fictional currency
  var MAX_QTY=99;

  /* ---------------- data ---------------- */
  var PRODUCT={
    id:"diz-album-01",
    cover:"assets/hero-desktop-square.webp",
    price:128,
    cat:{cn:"专辑 · CD",jp:"アルバム · CD",en:"ALBUM · CD"},
    title:"ONCE AND FOR ALL",
    sub:{cn:"DiŹ 首张世界巡演纪念专辑",jp:"DiŹ 初のワールドツアー記念アルバム",en:"DiŹ First World Tour Album"},
    desc:{cn:"收录 2026 世界巡演同名主打及全部现场向曲目，附赠随机成员纪念卡与限定挂牌。",
          jp:"2026 ワールドツアーのタイトル曲とライブ楽曲を全収録。ランダム封入のメンバーカードと限定ラミネート付き。",
          en:"The 2026 World Tour title track plus every live cut, with a random member card and a limited laminate pass."},
    format:{cn:"限定盤 · CD + 纪念卡 + 挂牌",jp:"限定盤 · CD + カード + ラミネート",en:"Limited edition · CD + card + laminate"},
    tracks:["NEW SENSATION","BREAK THE LIMITATION","FIRE","WHAT YOU WANT","IMPERIAL CHAIN","NEVER LOSE MY RULE","ZONE OF OVERLAP","LOOK AT","POISONOUS GANGSTER"]
  };
  var SPEAKER={
    id:"tsukumo-bird-speaker",
    cover:"assets/tsukumo-bird-640.webp",
    artwork:"assets/tsukumo-bird-1600.webp",
    price:199,
    cat:{cn:"音响装置 · SPEAKER",jp:"オーディオ · スピーカー",en:"AUDIO · SPEAKER"},
    title:{cn:"月云鸟牌音响",jp:"月雲鳥印のスピーカー",en:"TSUKUMO BIRD SPEAKER"},
    sub:{cn:"哈哈！发出噪音~乐队游戏 ~",
         jp:"ハハッ！音を鳴らせ〜！バンドごっこだ〜！",
         en:"Ha ha! Make some noise! Let’s play band!"},
    desc:{cn:"内置吉他、架子鼓、键盘和贝斯四种音色，播放月光一郎的歌曲，即可自动演奏。",
          jp:"ギター、ドラム、キーボード、ベースの4種類の音色を搭載。月光一郎の楽曲を再生すると、自動で演奏が始まります。",
          en:"Includes four instrument sounds for guitar, drums, keyboards and bass. Play a song by 月光一郎 and the speaker automatically plays along."},
    format:{cn:"月云鸟牌扬声器 × 1",jp:"月雲鳥印スピーカー × 1台",en:"1 × Tsukumo Bird speaker"}
  };
  var PRODUCTS=Object.create(null);
  PRODUCTS[PRODUCT.id]=PRODUCT;
  PRODUCTS[SPEAKER.id]=SPEAKER;
  function prod(id){return PRODUCTS[id];}
  function productTitle(p){return typeof p.title==="string"?p.title:p.title[LANG];}

  var T={
    cn:{back:"返回周边",edit:"返回商品",qty:"数量",buy:"立即购买",tracks:"曲目",confirm:"确认订单",name:"订单署名",placeholder:"输入想印在订单卡上的昵称",amount:"合计",submit:"确认购买",note:"仅供模拟体验，不会扣款或发货。署名只用于生成这张订单卡。",ready:"订单已生成",save:"保存订单卡",hint:"订单只在当前页面显示，离开前记得保存。",error:"订单卡加载失败，点击重试",empty:"请先选择一件周边",preview:"纪念订单卡"},
    jp:{back:"グッズ一覧へ",edit:"商品に戻る",qty:"数量",buy:"今すぐ購入",tracks:"収録曲",confirm:"ご注文の確認",name:"お名前",placeholder:"カードに印字するニックネーム",amount:"合計",submit:"購入を確定",note:"購入シミュレーションです。決済や発送はありません。お名前は記念カードの作成にのみ使います。",ready:"ご注文完了",save:"記念カードを保存",hint:"注文内容はこの画面にのみ表示されます。ページを閉じる前に保存してください。",error:"読み込みエラー。再試行",empty:"商品をお選びください",preview:"注文記念カード"},
    en:{back:"Back to goods",edit:"Back to item",qty:"Quantity",buy:"Buy now",tracks:"Track list",confirm:"Review order",name:"Name on card",placeholder:"Enter a nickname",amount:"Total",submit:"Place order",note:"For fun only. No payments or shipping. Your nickname appears only on your card.",ready:"Order complete",save:"Save order card",hint:"Save your card before leaving. This order is only available on this page.",error:"Card unavailable. Try again",empty:"Choose an item first",preview:"Souvenir order card"}
  };
  var LANG=window.DiZLanguage.get();
  var params=new URLSearchParams(location.search);
  var qty=Number(params.get('qty')||1);
  var validQty=Number.isInteger(qty)&&qty>=1&&qty<=MAX_QTY;
  if(!validQty)qty=1;
  var item=prod(params.get('id'));
  var nickname='',order=null;
  function esc(s){
    return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});
  }
  function route(path){return window.DiZLanguage.url(path,LANG);}
  function back(){return '<a class="return-link" href="shop.html">'+T[LANG].back+'</a>';}
  function renderShop(app){
    app.innerHTML='<h1 class="section-title">GOODS</h1><div class="prod-grid">'+Object.values(PRODUCTS).map(function(p){
      return '<a class="prod-card" href="product.html?id='+p.id+'"><span class="prod-img"><img src="'+p.cover+'" alt=""></span>'
        +'<span class="prod-cat">'+esc(p.cat[LANG])+'</span><strong>'+esc(productTitle(p))+'</strong><span class="prod-price">'+money(p.price)+'</span></a>';
    }).join('')+'</div>';
  }
  function renderProduct(app,p,t){
    if(!p){app.innerHTML=back()+'<h1>'+t.empty+'</h1>';return;}
    var title=esc(productTitle(p));
    document.title=productTitle(p)+' — GOODS · TSUKUMO99 · DiŹ';
    if(window.frameElement?.matches(".site-page:not([hidden])"))window.parent.document.title=document.title;
    var tracks=p.tracks?'<details class="prod-tracks"><summary>'+t.tracks+'</summary><ol>'+p.tracks.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol></details>':'';
    app.innerHTML=back()+'<article class="prod-detail"><img class="prod-art" src="'+(p.artwork||p.cover)+'" alt="'+title+'">'
      +'<div class="prod-info"><p class="prod-cat">'+esc(p.cat[LANG])+'</p><h1>'+title+'</h1><p class="prod-sub">'+esc(p.sub[LANG])+'</p>'
      +'<strong class="prod-price">'+money(p.price)+'</strong>'
      +'<div class="buy-row"><div class="prod-qty" role="group" aria-label="'+t.qty+'"><button data-act="pdec" aria-label="'+t.qty+' −">−</button><output></output><button data-act="pinc" aria-label="'+t.qty+' +">+</button></div>'
      +'<a class="primary-action" data-act="buy">'+t.buy+'</a></div><p>'+esc(p.desc[LANG])+'</p><p class="prod-spec">'+esc(p.format[LANG])+'</p>'+tracks+'</div></article>';
    var less=app.querySelector('[data-act=pdec]'),more=app.querySelector('[data-act=pinc]');
    function refresh(){
      less.disabled=qty===1;
      more.disabled=qty===MAX_QTY;
      app.querySelector('output').textContent=qty;
      app.querySelector('[data-act=buy]').href=route('checkout.html?id='+p.id+'&qty='+qty);
    }
    less.onclick=function(){if(qty>1)qty--;refresh();};
    more.onclick=function(){if(qty<MAX_QTY)qty++;refresh();};
    refresh();
  }
  function renderCheckout(app,p,t){
    if(!p||!validQty){app.innerHTML=back()+'<h1>'+t.empty+'</h1>';return;}
    if(order){renderOrder(app,p,t);return;}
    app.innerHTML='<a class="return-link" href="product.html?id='+p.id+'&amp;qty='+qty+'">'+t.edit+'</a><h1>'+t.confirm+'</h1>'
      +'<div class="order-item"><img src="'+p.cover+'" alt=""><div><strong>'+esc(productTitle(p))+'</strong><p>'+money(p.price)+' × '+qty+'</p></div></div>'
      +'<form autocomplete="off"><label>'+t.name+'<input type="text" maxlength="18" placeholder="'+t.placeholder+'" required></label>'
      +'<p class="order-note">'+t.note+'</p><div class="order-total">'+t.amount+'<strong>'+money(p.price*qty)+'</strong></div>'
      +'<button class="primary-action" type="submit" data-act="purchase">'+t.submit+'</button></form>';
    var input=app.querySelector('input'),buy=app.querySelector('button');
    input.value=nickname;
    input.oninput=function(){nickname=input.value;buy.disabled=!nickname.trim();};
    input.oninput();
    app.querySelector('form').onsubmit=function(e){
      e.preventDefault();
      if(!nickname.trim()||order)return;
      var now=new Date();
      order={name:nickname.trim(),number:'99-'+now.getTime().toString(36).toUpperCase(),date:[now.getFullYear(),now.getMonth()+1,now.getDate()].map(function(n){return String(n).padStart(2,'0');}).join('.')};
      renderOrder(app,p,t);
      window.scrollTo({top:0,behavior:'instant'});
    };
  }

  // Use the very same canvas for preview and download. Keep the original aspect ratio.
  function drawOrder(canvas,img,p,t){
    var w=1080,artH=Math.round(w*img.naturalHeight/img.naturalWidth);
    canvas.width=w;canvas.height=artH+780;
    var g=canvas.getContext('2d');
    var ink='#200711',paper='#fff3f6',rose='#ff96bc',muted='#dcb0bf';
    function text(value,x,y,size,color,weight,align,width,family){
      g.font=(weight||600)+' '+size+'px '+(family||'system-ui, sans-serif');
      g.fillStyle=color;g.textAlign=align||'left';
      g.fillText(value,x,y,width||960);
    }
    g.fillStyle=ink;g.fillRect(0,0,w,canvas.height);
    var mono='"Space Mono",monospace';
    text('TSUKUMO99',60,82,46,paper,700,'left',510,mono);
    text('TOUR GOODS',1020,80,32,rose,700,'right',440,mono);
    g.drawImage(img,0,124,w,artH);
    var y=124+artH;
    text(p.cat[LANG],60,y+79,40,rose);
    text(productTitle(p),60,y+179,76,paper,700,'left',960,'"Oswald",system-ui,sans-serif');
    text(money(p.price)+'  ×  '+qty,60,y+262,42,muted);
    text(t.amount+'   '+money(p.price*qty),1020,y+262,46,paper,700,'right',520);
    g.strokeStyle='#915364';g.lineWidth=3;g.setLineDash([11,10]);g.beginPath();g.moveTo(0,y+323);g.lineTo(w,y+323);g.stroke();
    g.globalCompositeOperation='destination-out';
    [0,w].forEach(function(x){g.beginPath();g.arc(x,y+323,24,0,2*Math.PI);g.fill();});
    g.globalCompositeOperation='source-over';
    text(t.name,60,y+414,42,muted);
    text(order.name,1020,y+414,48,paper,650,'right',630);
    text(order.number,60,y+505,42,paper,700,'left',520,mono);
    text(order.date,1020,y+505,42,paper,700,'right',410,mono);
    g.fillStyle='#bb0040';g.fillRect(0,y+564,w,92);
    text('DiŹ  /  UNOFFICIAL FAN PROJECT',540,y+623,30,paper,700,'center',970,mono);
  }
  function renderOrder(app,p,t){
    app.innerHTML='<section class="order-done"><h1 role="status">'+t.ready+'</h1><canvas role="img" aria-label="'+esc([t.preview,productTitle(p),t.qty,qty,t.amount,money(p.price*qty),order.name,order.number,order.date].join(' · '))+'"></canvas>'
      +'<button class="primary-action" data-act="save" disabled>'+t.save+'</button><p class="order-note">'+t.hint+'</p>'+back()+'</section>';
    var canvas=app.querySelector('canvas'),save=app.querySelector('button');
    function retry(){save.disabled=false;save.textContent=t.error;save.onclick=prepare;}
    function prepare(){
      save.disabled=true;save.textContent=t.save;
      var image=new Image();
      image.onload=function(){
        if(!canvas.isConnected)return;
        drawOrder(canvas,image,p,t);
        save.disabled=false;
        save.onclick=function(){
          canvas.toBlob(function(blob){
            if(!blob){retry();return;}
            var link=document.createElement('a');
            link.download='TSUKUMO99-'+order.number+'.png';
            link.href=URL.createObjectURL(blob);
            document.body.appendChild(link);link.click();link.remove();
            setTimeout(function(){URL.revokeObjectURL(link.href);},10000);
          },'image/png');
        };
      };
      image.onerror=function(){
        if(!p.artwork){retry();return;}
        image.onerror=retry;
        image.src=p.cover;
      };
      image.src=p.artwork||p.cover;
    }
    prepare();
  }
  function render(){
    var t=T[LANG];
    if(byId('shopApp'))renderShop(byId('shopApp'));
    if(byId('productApp'))renderProduct(byId('productApp'),item,t);
    if(byId('checkoutApp'))renderCheckout(byId('checkoutApp'),item,t);
  }
  document.addEventListener('dizlanguagechange',function(e){
    if(LANG===e.detail.lang)return;
    LANG=e.detail.lang;render();
  });
  render();
})();
