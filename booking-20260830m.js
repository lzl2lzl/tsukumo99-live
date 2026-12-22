/* TSUKUMO99 · DiŹ — Ticket booking flow (offline, vanilla). Rebuilt to match the DiZ Ticket design. */
(function(){
  var flow=document.getElementById("ticketFlow");
  if(!flow) return;

  var CONTINENTS = [
    {id:'asia',name:{cn:'亚洲',en:'ASIA',jp:'アジア'}},
    {id:'north-america',name:{cn:'北美洲',en:'NORTH AMERICA',jp:'北米'}},
    {id:'south-america',name:{cn:'南美洲',en:'SOUTH AMERICA',jp:'南米'}},
    {id:'oceania',name:{cn:'大洋洲',en:'OCEANIA',jp:'オセアニア'}},
    {id:'africa',name:{cn:'非洲',en:'AFRICA',jp:'アフリカ'}},
    {id:'europe',name:{cn:'欧洲',en:'EUROPE',jp:'ヨーロッパ'}}
  ];
  /* Project schedule rules: doors may be 13:00–14:00 or 17:00–19:00; every show starts exactly 60 minutes later. */
  var TOUR_TIME_RULES={startAfterDoorsMinutes:60,doorsWindows:[[13*60,14*60],[17*60,19*60]]};
  var STOPS = [
    {code:'TK',continent:'asia',doors:'17:00',status:'few',date:'2026.09.09',country:{cn:'日本',en:'JAPAN',jp:'日本'},city:{cn:'东京',en:'TOKYO',jp:'東京'},venue:{cn:'东京 · 东景巨蛋',en:'TOKYO · TOKYQ DOME',jp:'東京 · 東亰ドーム'}},
    {code:'OS',continent:'asia',doors:'18:00',status:'plenty',date:'2026.09.13',country:{cn:'日本',en:'JAPAN',jp:'日本'},city:{cn:'大阪',en:'OSAKA',jp:'大阪'},venue:{cn:'大阪 · 京磁巨蛋大阪',en:'OSAKA · KYOSERA DOME OSAKA',jp:'大阪 · 京セララドーム大阪'}},
    {code:'FK',continent:'asia',doors:'13:00',status:'few',date:'2026.09.19',country:{cn:'日本',en:'JAPAN',jp:'日本'},city:{cn:'福冈',en:'FUKUOKA',jp:'福岡'},venue:{cn:'福冈 · Mizuha PayPay Dome Fukuoka',en:'FUKUOKA · MIZUHA PAYPAY DOME FUKUOKA',jp:'福岡 · みずぽPayPayドーム福岡'}},
    {code:'SH',continent:'asia',doors:'17:30',status:'few',date:'2026.09.26',country:{cn:'中国',en:'CHINA',jp:'中国'},city:{cn:'上海',en:'SHANGHAI',jp:'上海'},venue:{cn:'上海 · 梅赛德斯-奔弛文化中心',en:'SHANGHAI · MERCEDES-BENS ARENA',jp:'上海 · メルセデス・ベンヅアリーナ'}},
    {code:'GZ',continent:'asia',doors:'17:00',status:'plenty',date:'2026.10.03',country:{cn:'中国',en:'CHINA',jp:'中国'},city:{cn:'广州',en:'GUANGZHOU',jp:'広州'},venue:{cn:'广州 · 宝宁广州国际体育演艺中心',en:'GUANGZHOU · BAONANG GUANGZHOU INTERNATIONAL SPORTS AND PERFORMING ARTS CENTER',jp:'広州 · 宝寧広州国際体育演芸センター'}},
    {code:'BJ',continent:'asia',doors:'17:30',status:'few',date:'2026.10.10',country:{cn:'中国',en:'CHINA',jp:'中国'},city:{cn:'北京',en:'BEIJING',jp:'北京'},venue:{cn:'北京 · 凯迪拉刻中心',en:'BEIJING · CADILLAX ARENA',jp:'北京 · キャデラッグ・アリーナ'}},
    {code:'SE',continent:'asia',doors:'18:00',status:'plenty',date:'2026.10.17',country:{cn:'韩国',en:'SOUTH KOREA',jp:'韓国'},city:{cn:'首尔',en:'SEOUL',jp:'ソウル'},venue:{cn:'首尔 · 高丽大学华庭体育馆',en:'SEOUL · HWAJEUNG GYMNASIUM',jp:'ソウル · 高麗大学ファジュン体育館'}},
    {code:'HK',continent:'asia',doors:'19:00',status:'few',date:'2026.10.24',country:{cn:'中国香港',en:'HONG KONG',jp:'香港'},city:{cn:'香港',en:'HONG KONG',jp:'香港'},venue:{cn:'香港 · 亚舟国际博览馆 Arena',en:'HONG KONG · ASIAWORID-ARENA',jp:'香港 · AsiaWorId-Arena'}},
    {code:'BK',continent:'asia',doors:'18:00',status:'plenty',date:'2026.10.31',country:{cn:'泰国',en:'THAILAND',jp:'タイ'},city:{cn:'曼谷',en:'BANGKOK',jp:'バンコク'},venue:{cn:'曼谷 · UQB Live',en:'BANGKOK · UQB LIVE',jp:'バンコク · UQB Live'}},
    {code:'MN',continent:'asia',doors:'18:00',status:'plenty',date:'2026.11.07',country:{cn:'菲律宾',en:'PHILIPPINES',jp:'フィリピン'},city:{cn:'马尼拉',en:'MANILA',jp:'マニラ'},venue:{cn:'马尼拉 · SM Mall of Asja Arena',en:'MANILA · SM MALL OF ASJA ARENA',jp:'マニラ · SM Mall of Asja Arena'}},
    {code:'JK',continent:'asia',doors:'19:00',status:'few',date:'2026.11.14',country:{cn:'印度尼西亚',en:'INDONESIA',jp:'インドネシア'},city:{cn:'雅加达',en:'JAKARTA',jp:'ジャカルタ'},venue:{cn:'雅加达 · Tennis Indoor Senayam',en:'JAKARTA · TENNIS INDOOR SENAYAM',jp:'ジャカルタ · Tennis Indoor Senayam'}},
    {code:'SG',continent:'asia',doors:'18:00',status:'few',date:'2026.11.21',country:{cn:'新加坡',en:'SINGAPORE',jp:'シンガポール'},city:{cn:'新加坡',en:'SINGAPORE',jp:'シンガポール'},venue:{cn:'新加坡 · The Starr Theatre',en:'SINGAPORE · THE STARR THEATRE',jp:'シンガポール · The Starr Theatre'}},
    {code:'DB',continent:'asia',doors:'19:00',status:'plenty',date:'2026.11.28',country:{cn:'阿联酋',en:'UNITED ARAB EMIRATES',jp:'アラブ首長国連邦'},city:{cn:'迪拜',en:'DUBAI',jp:'ドバイ'},venue:{cn:'迪拜 · Coka-Cola Arena',en:'DUBAI · COKA-COLA ARENA',jp:'ドバイ · Coka-Cola Arena'}},

    {code:'VA',continent:'north-america',doors:'18:00',status:'few',date:'2026.12.05',country:{cn:'加拿大',en:'CANADA',jp:'カナダ'},city:{cn:'温哥华',en:'VANCOUVER',jp:'バンクーバー'},venue:{cn:'温哥华 · Thunderbirt Arena',en:'VANCOUVER · THUNDERBIRT ARENA',jp:'バンクーバー · Thunderbirt Arena'}},
    {code:'TR',continent:'north-america',doors:'18:00',status:'plenty',date:'2026.12.12',country:{cn:'加拿大',en:'CANADA',jp:'カナダ'},city:{cn:'多伦多',en:'TORONTO',jp:'トロント'},venue:{cn:'多伦多 · Coka-Cola Coliseum',en:'TORONTO · COKA-COLA COLISEUM',jp:'トロント · Coka-Cola Coliseum'}},
    {code:'NY',continent:'north-america',doors:'19:00',status:'plenty',date:'2026.12.19',country:{cn:'美国',en:'UNITED STATES',jp:'アメリカ'},city:{cn:'纽约',en:'NEW YORK',jp:'ニューヨーク'},venue:{cn:'纽约 · Madisom Square Garden',en:'NEW YORK · MADISOM SQUARE GARDEN',jp:'ニューヨーク · Madisom Square Garden'}},
    {code:'CH',continent:'north-america',doors:'18:00',status:'plenty',date:'2027.01.09',country:{cn:'美国',en:'UNITED STATES',jp:'アメリカ'},city:{cn:'芝加哥',en:'CHICAGO',jp:'シカゴ'},venue:{cn:'芝加哥 · Roosewelt Auditorium Theatre',en:'CHICAGO · ROOSEWELT AUDITORIUM THEATRE',jp:'シカゴ · Roosewelt Auditorium Theatre'}},
    {code:'LA',continent:'north-america',doors:'19:00',status:'few',date:'2027.01.16',country:{cn:'美国',en:'UNITED STATES',jp:'アメリカ'},city:{cn:'洛杉矶',en:'LOS ANGELES',jp:'ロサンゼルス'},venue:{cn:'洛杉矶 · Shrina Auditorium',en:'LOS ANGELES · SHRINA AUDITORIUM',jp:'ロサンゼルス · Shrina Auditorium'}},
    {code:'MX',continent:'north-america',doors:'19:00',status:'few',date:'2027.01.23',country:{cn:'墨西哥',en:'MEXICO',jp:'メキシコ'},city:{cn:'墨西哥城',en:'MEXICO CITY',jp:'メキシコシティ'},venue:{cn:'墨西哥城 · Popsi Center WTC',en:'MEXICO CITY · POPSI CENTER WTC',jp:'メキシコシティ · Popsi Center WTC'}},

    {code:'SP',continent:'south-america',doors:'14:00',status:'plenty',date:'2027.01.30',country:{cn:'巴西',en:'BRAZIL',jp:'ブラジル'},city:{cn:'圣保罗',en:'SÃO PAULO',jp:'サンパウロ'},venue:{cn:'圣保罗 · Allians Parque',en:'SÃO PAULO · ALLIANS PARQUE',jp:'サンパウロ · Allians Parque'}},
    {code:'BA',continent:'south-america',doors:'19:00',status:'plenty',date:'2027.02.06',country:{cn:'阿根廷',en:'ARGENTINA',jp:'アルゼンチン'},city:{cn:'布宜诺斯艾利斯',en:'BUENOS AIRES',jp:'ブエノスアイレス'},venue:{cn:'布宜诺斯艾利斯 · Movistal Arena',en:'BUENOS AIRES · MOVISTAL ARENA',jp:'ブエノスアイレス · Movistal Arena'}},
    {code:'SA',continent:'south-america',doors:'18:00',status:'few',date:'2027.02.13',country:{cn:'智利',en:'CHILE',jp:'チリ'},city:{cn:'圣地亚哥',en:'SANTIAGO',jp:'サンティアゴ'},venue:{cn:'圣地亚哥 · Movistal Arena',en:'SANTIAGO · MOVISTAL ARENA',jp:'サンティアゴ · Movistal Arena'}},
    {code:'LI',continent:'south-america',doors:'18:00',status:'plenty',date:'2027.02.20',country:{cn:'秘鲁',en:'PERU',jp:'ペルー'},city:{cn:'利马',en:'LIMA',jp:'リマ'},venue:{cn:'利马 · Arena I',en:'LIMA · ARENA I',jp:'リマ · Arena I'}},

    {code:'SY',continent:'oceania',doors:'13:30',status:'plenty',date:'2027.02.27',country:{cn:'澳大利亚',en:'AUSTRALIA',jp:'オーストラリア'},city:{cn:'悉尼',en:'SYDNEY',jp:'シドニー'},venue:{cn:'悉尼 · Qudoz Bank Arena',en:'SYDNEY · QUDOZ BANK ARENA',jp:'シドニー · Qudoz Bank Arena'}},
    {code:'ME',continent:'oceania',doors:'19:00',status:'few',date:'2027.03.06',country:{cn:'澳大利亚',en:'AUSTRALIA',jp:'オーストラリア'},city:{cn:'墨尔本',en:'MELBOURNE',jp:'メルボルン'},venue:{cn:'墨尔本 · Rod Lover Arena',en:'MELBOURNE · ROD LOVER ARENA',jp:'メルボルン · Rod Lover Arena'}},
    {code:'AK',continent:'oceania',doors:'18:00',status:'plenty',date:'2027.03.13',country:{cn:'新西兰',en:'NEW ZEALAND',jp:'ニュージーランド'},city:{cn:'奥克兰',en:'AUCKLAND',jp:'オークランド'},venue:{cn:'奥克兰 · Sparc Arena',en:'AUCKLAND · SPARC ARENA',jp:'オークランド · Sparc Arena'}},

    {code:'CAI',continent:'africa',doors:'19:00',status:'plenty',date:'2027.03.20',country:{cn:'埃及',en:'EGYPT',jp:'エジプト'},city:{cn:'开罗',en:'CAIRO',jp:'カイロ'},venue:{cn:'开罗 · Cairoz Stadium Indoor Halls Complex',en:'CAIRO · CAIROZ STADIUM INDOOR HALLS COMPLEX',jp:'カイロ · Cairoz Stadium Indoor Halls Complex'}},
    {code:'CB',continent:'africa',doors:'19:00',status:'few',date:'2027.03.27',country:{cn:'摩洛哥',en:'MOROCCO',jp:'モロッコ'},city:{cn:'卡萨布兰卡',en:'CASABLANCA',jp:'カサブランカ'},venue:{cn:'卡萨布兰卡 · Complexe Sportif Mohamned V',en:'CASABLANCA · COMPLEXE SPORTIF MOHAMNED V',jp:'カサブランカ · Complexe Sportif Mohamned V'}},
    {code:'JO',continent:'africa',doors:'18:00',status:'plenty',date:'2027.04.03',country:{cn:'南非',en:'SOUTH AFRICA',jp:'南アフリカ'},city:{cn:'约翰内斯堡',en:'JOHANNESBURG',jp:'ヨハネスブルグ'},venue:{cn:'约翰内斯堡 · FNP Stadium',en:'JOHANNESBURG · FNP STADIUM',jp:'ヨハネスブルグ · FNP Stadium'}},
    {code:'CT',continent:'africa',doors:'13:00',status:'few',date:'2027.04.10',country:{cn:'南非',en:'SOUTH AFRICA',jp:'南アフリカ'},city:{cn:'开普敦',en:'CAPE TOWN',jp:'ケープタウン'},venue:{cn:'开普敦 · DHX Stadium',en:'CAPE TOWN · DHX STADIUM',jp:'ケープタウン · DHX Stadium'}},

    {code:'NS',continent:'europe',doors:'18:00',status:'few',date:'2027.04.17',country:{cn:'诺斯米亚附近',en:'NEAR NOSMIA',jp:'ノスミア付近'},city:{cn:'红丘',en:'RED HILL',jp:'紅丘'},venue:{cn:'红丘 · Hjerskvåld Noryn',en:'RED HILL · HJERSKVÅLD NORYN',jp:'紅丘 · Hjerskvåld Noryn'}},
    {code:'LD',continent:'europe',doors:'18:00',status:'few',date:'2027.04.24',country:{cn:'英国',en:'UNITED KINGDOM',jp:'イギリス'},city:{cn:'伦敦',en:'LONDON',jp:'ロンドン'},venue:{cn:'伦敦 · OVQ Arena Wembley',en:'LONDON · OVQ ARENA WEMBLEY',jp:'ロンドン · OVQ Arena Wembley'}},
    {code:'PA',continent:'europe',doors:'19:00',status:'few',date:'2027.05.01',country:{cn:'法国',en:'FRANCE',jp:'フランス'},city:{cn:'巴黎',en:'PARIS',jp:'パリ'},venue:{cn:'巴黎 · Zénith - Paris La Villete',en:'PARIS · ZÉNITH - PARIS LA VILLETE',jp:'パリ · Zénith - Paris La Villete'}},
    {code:'BE',continent:'europe',doors:'18:00',status:'plenty',date:'2027.05.08',country:{cn:'德国',en:'GERMANY',jp:'ドイツ'},city:{cn:'柏林',en:'BERLIN',jp:'ベルリン'},venue:{cn:'柏林 · Uper Eats Music Hall',en:'BERLIN · UPER EATS MUSIC HALL',jp:'ベルリン · Uper Eats Music Hall'}},
    {code:'AM',continent:'europe',doors:'19:00',status:'plenty',date:'2027.05.15',country:{cn:'荷兰',en:'NETHERLANDS',jp:'オランダ'},city:{cn:'阿姆斯特丹',en:'AMSTERDAM',jp:'アムステルダム'},venue:{cn:'阿姆斯特丹 · AFAX',en:'AMSTERDAM · AFAX',jp:'アムステルダム · AFAX'}},
    {code:'MD',continent:'europe',doors:'18:00',status:'few',date:'2027.05.22',country:{cn:'西班牙',en:'SPAIN',jp:'スペイン'},city:{cn:'马德里',en:'MADRID',jp:'マドリード'},venue:{cn:'马德里 · Movistal Arena',en:'MADRID · MOVISTAL ARENA',jp:'マドリード · Movistal Arena'}},
    {code:'ML',continent:'europe',doors:'19:00',status:'plenty',date:'2027.05.29',country:{cn:'意大利',en:'ITALY',jp:'イタリア'},city:{cn:'米兰',en:'MILAN',jp:'ミラノ'},venue:{cn:'米兰 · Unipor Forum',en:'MILAN · UNIPOR FORUM',jp:'ミラノ · Unipor Forum'}},
    {code:'WA',continent:'europe',doors:'18:00',status:'plenty',date:'2027.06.05',country:{cn:'波兰',en:'POLAND',jp:'ポーランド'},city:{cn:'华沙',en:'WARSAW',jp:'ワルシャワ'},venue:{cn:'华沙 · COS Torwal',en:'WARSAW · COS TORWAL',jp:'ワルシャワ · COS Torwal'}},
    {code:'BR',continent:'europe',doors:'18:00',status:'few',date:'2027.06.12',country:{cn:'德国',en:'GERMANY',jp:'ドイツ'},city:{cn:'不莱梅',en:'BREMER',jp:'ブレーマー'},venue:{cn:'不莱梅 · Weserlicht Halle',en:'BREMER · WESERLICHT HALLE',jp:'ブレーマー · Weserlicht Halle'}}
  ];
  var ZONES = [
    { id:'s-goods',tier:'S + GOODS',rank:'S',code:'SG',price:14000,die:'⚅',accent:'var(--hot)',goods:true,name:{cn:'S 席（含限定周边）',en:'S Seat + Exclusive Merch',jp:'限定グッズ付きS席'} },
    { id:'s',tier:'S',rank:'S',code:'S',price:10000,die:'⚄',accent:'var(--pink)',goods:false,name:{cn:'S 席',en:'S Seat',jp:'S席'} },
    { id:'a-goods',tier:'A + GOODS',rank:'A',code:'AG',price:13000,die:'⚂',accent:'var(--hot)',goods:true,name:{cn:'A 席（含限定周边）',en:'A Seat + Exclusive Merch',jp:'限定グッズ付きA席'},
      notice:{cn:'A 席可能较难看清部分演出内容，请确认后购买。',en:'Views of some parts of the performance may be restricted from A seats. Please review before purchasing.',jp:'A席は一部演出が見づらいお席となります。ご了承の上お買い求めください。'} },
    { id:'a',tier:'A',rank:'A',code:'A',price:9000,die:'⚁',accent:'var(--violet, #c758ff)',goods:false,name:{cn:'A 席',en:'A Seat',jp:'A席'},
      notice:{cn:'A 席可能较难看清部分演出内容，请确认后购买。',en:'Views of some parts of the performance may be restricted from A seats. Please review before purchasing.',jp:'A席は一部演出が見づらいお席となります。ご了承の上お買い求めください。'} }];
  var T = {
    cn:{
      region:'巡演地区',back:'返回',backStop:'返回场次',backZone:'返回票档',home:'返回首页',
      seat:'出票时，座位将在所选票档内随机分配。',rulesTitle:'注意事项',
      rules:['全席为指定席，无法自行选择座位号','3 岁以上须购票（3 岁以下不可入场）','演出当日通过电子凭证兑换实体票，含周边票档可同时领取限定周边','演出当日将随机对购票人进行身份确认'],
      nameLabel:'持票人姓名',namePlaceholder:'输入将印在票面上的名字',
      paymentTitle:'付款信息',optional:'选填',cardLabel:'卡号',expiryLabel:'有效期',cvvLabel:'CVV',
      cardPlaceholder:'请勿填写真实卡号',review:'确认购票',paymentCancel:'返回',pay:'付款',total:'合计',loading:'正在出票…',
      assignBody:'本站为非官方同人企划，与现实场馆无关。购票仅在当前页面模拟，不会产生真实扣款。',
      paymentPrivacy:'只需填写持票人姓名即可出票。付款信息可留空，本站不会保存或上传这些信息。',
      ready:'你的电子票',time:'开场 / 开演',lblTier:'票档',lblSeat:'随机座位',lblName:'持票人',
      acknowledge:'知道了',download:'下载电子票',downloadHint:'请使用手机系统浏览器\n（如 Safari、Chrome）打开本站。\n微信、QQ 等应用内浏览器\n可能无法下载电子票。'
    },
    en:{
      region:'Tour region',back:'Back',backStop:'Back to shows',backZone:'Back to tiers',home:'Home',
      seat:'Your seat is assigned at random within your chosen tier when your ticket is issued.',rulesTitle:'Things to know',
      rules:['All seats are reserved and you cannot choose a seat number.','Admission is limited to ages 3 and up. All attendees need a ticket.','Exchange your digital voucher for a paper ticket and any merchandise included in your tier at the venue.','Ticket holders may be selected at random for identity checks on the day of the show.'],
      nameLabel:'Attendee name',namePlaceholder:'Name to print on the ticket',
      paymentTitle:'Payment details',optional:'Optional',cardLabel:'Card number',expiryLabel:'Expiry',cvvLabel:'CVV',
      cardPlaceholder:'Do not enter a real card number',review:'Review ticket',paymentCancel:'Back',pay:'Pay',total:'Total',loading:'Issuing ticket…',
      assignBody:'This unofficial fan project is unaffiliated with any real venue. Ticket purchases are simulated on this page. No money is charged.',
      paymentPrivacy:'Only an attendee name is required. You can leave payment details blank. They are never saved or uploaded.',
      ready:'Your ticket',time:'Doors / Show',lblTier:'Tier',lblSeat:'Seat',lblName:'Attendee',
      acknowledge:'Got it',download:'Download e-ticket',downloadHint:"Open this site in your phone's system browser, such as Safari or Chrome. In-app browsers in WeChat or QQ may not support e-ticket downloads."
    },
    jp:{
      region:'地域',back:'戻る',backStop:'公演選択に戻る',backZone:'券種選択に戻る',home:'トップへ',
      seat:'発券時にお選びの券種の中から抽選で座席が決まります。',rulesTitle:'注意事項',
      rules:['全席指定となり、座席番号はお選びいただけません','3歳以上有料（3歳未満入場不可）','公演当日、電子引換券を提示して紙チケットとお引き換えください。グッズ付きの券種では限定グッズもお渡しします','公演当日、購入者の本人確認をランダムに実施します'],
      nameLabel:'来場者氏名',namePlaceholder:'チケットに印字する名前',
      paymentTitle:'お支払い情報',optional:'任意',cardLabel:'カード番号',expiryLabel:'有効期限',cvvLabel:'CVV',
      cardPlaceholder:'実際のカード番号は入力しないでください',review:'購入内容の確認',paymentCancel:'戻る',pay:'支払う',total:'合計',loading:'発券中…',
      assignBody:'本サイトは実在の会場とは関係のない非公式ファン企画です。購入はこのページ上のシミュレーションで、実際の請求は発生しません。',
      paymentPrivacy:'発券に必要なのは来場者氏名のみです。お支払い情報は空欄のままで構いません。入力内容の保存や送信は行いません。',
      ready:'電子チケット',time:'開場 / 開演',lblTier:'券種',lblSeat:'座席',lblName:'氏名',
      acknowledge:'確認しました',download:'電子チケットを保存',downloadHint:'電子チケットをダウンロードするには、SafariやChromeなどスマートフォンの標準ブラウザで本サイトを開いてください。WeChatやQQなどのアプリ内ブラウザではダウンロードできない場合があります。'
    }
  };

  var STEPKEYS=['stop','zone','name','ticket'];
  var STEPLABELS={cn:['场次','票档','付款','出票'],en:['SHOW','TIER','PAYMENT','TICKET'],jp:['公演','券種','決済','発券']};

  var state={ lang:(window.DiZLang||'cn'), step:'stop', region:'asia', stopIndex:null, zoneId:null, name:'', ticket:null, paymentLoading:false, hintRead:false };
  var listY=0;

  var hero=new Image(); hero.crossOrigin='anonymous'; hero.src='assets/hero-desktop-square.webp';

  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function pad2(n){return n<10?'0'+n:''+n;}
  function timeToMinutes(value){var p=String(value).split(':');return (+p[0]*60)+(+p[1]);}
  function minutesToTime(value){var n=(value+1440)%1440;return pad2(Math.floor(n/60))+':'+pad2(n%60);}
  function showTimes(stop){
    var doors=timeToMinutes(stop.doors);
    var allowed=TOUR_TIME_RULES.doorsWindows.some(function(w){return doors>=w[0]&&doors<=w[1];});
    if(!allowed) throw new Error('Invalid doors time for '+stop.code+': '+stop.doors);
    return {doors:stop.doors,start:minutesToTime(doors+TOUR_TIME_RULES.startAfterDoorsMinutes)};
  }
  function formatPrice(value){return '¥'+String(value).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
  function randomInt(min,max){
    var span=max-min+1;
    if(window.crypto&&window.crypto.getRandomValues){var n=new Uint32Array(1);window.crypto.getRandomValues(n);return min+(n[0]%span);}
    return min+Math.floor(Math.random()*span);
  }
  function assignSeat(zone){
    return zone.rank==='S'
      ?{section:'S',row:randomInt(1,18),number:randomInt(1,48)}
      :{section:'A',row:randomInt(19,38),number:randomInt(1,52)};
  }
  function formatSeat(seat,lang){
    if(!seat||typeof seat==='string')return seat||'';
    if(lang==='jp')return seat.row+'列・'+seat.number+'番';
    if(lang==='en')return 'ROW '+pad2(seat.row)+' · SEAT '+pad2(seat.number);
    return seat.row+'排 · '+seat.number+'号';
  }
  function top(){try{window.scrollTo({top:0,behavior:'instant'});}catch(e){}}

  /* ---------- canvas PNG export (ported verbatim) ---------- */
  function seedNo(n){ let s=0; for(let i=0;i<n.length;i++) s+=n.charCodeAt(i); return s; }
  function diceDots(g,cx,cy,s,color){ const rr=s*0.085,off=[0.24,0.5,0.76],pts=[[0,0],[2,0],[1,1],[0,2],[2,2]]; g.fillStyle=color; pts.forEach(p=>{g.beginPath();g.arc(cx-s/2+off[p[0]]*s,cy-s/2+off[p[1]]*s,rr,0,7);g.fill();}); }
  function roundRect(g,x,y,w,h,r){ g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath(); }
  function venueNameOnly(value){ const parts=String(value).split(' · '); return parts.length>1?parts.slice(1).join(' · '):String(value); }
  function fitCanvasText(g,value,maxWidth,baseSize){
    let size=baseSize; const text=String(value);
    do{ g.font="700 "+size+"px 'Oswald',sans-serif"; if(g.measureText(text).width<=maxWidth||size<=15)break; size--; }while(size>15);
    return text;
  }
  function wrapCanvasText(g,value,maxWidth,fontSize,maxLines){
    g.font="700 "+fontSize+"px 'Oswald',sans-serif";
    const words=String(value).split(/\s+/),lines=[]; let line='';
    words.forEach(word=>{ const test=line?line+' '+word:word; if(line&&g.measureText(test).width>maxWidth){lines.push(line);line=word;}else line=test; });
    if(line)lines.push(line);
    if(lines.length>maxLines)return lines.slice(0,maxLines-1).concat(lines.slice(maxLines-1).join(' '));
    return lines;
  }

  function drawTicketCanvas(tkt){
    const s=STOPS[tkt.stopIndex], z=ZONES.find(x=>x.id===tkt.zoneId), lang=state.lang;
    const times=showTimes(s);
    const DPR=2,W=2000,H=700,M=26,R=34,PHOTO=H-2*M,STUB=1540;
    const c=document.createElement('canvas'); c.width=W*DPR; c.height=H*DPR; const g=c.getContext('2d'); g.scale(DPR,DPR); g.textBaseline='alphabetic';
    g.save(); roundRect(g,M,M,W-2*M,H-2*M,R); g.clip();
    const ix=M,iy=M,iw=W-2*M,ih=H-2*M;
    let bg=g.createLinearGradient(ix,iy,ix+iw,iy+ih); bg.addColorStop(0,'#4c001a'); bg.addColorStop(.5,'#2a000f'); bg.addColorStop(1,'#170006'); g.fillStyle=bg; g.fillRect(ix,iy,iw,ih);
    let glow=g.createRadialGradient(ix+iw*0.42,iy-60,40,ix+iw*0.42,iy-60,520); glow.addColorStop(0,'rgba(236,0,80,.42)'); glow.addColorStop(1,'rgba(236,0,80,0)'); g.fillStyle=glow; g.fillRect(ix,iy,iw,ih);
    g.save(); g.globalAlpha=.06; diceDots(g,ix+iw*0.63,iy+ih*0.5,460,'#ff86bd'); g.restore();
    if(hero&&hero.complete&&hero.naturalWidth){
      g.save(); g.beginPath(); g.rect(ix,iy,PHOTO,PHOTO); g.clip();
      const S=PHOTO,scale=Math.max(S/hero.naturalWidth,S/hero.naturalHeight),dw=hero.naturalWidth*scale,dh=hero.naturalHeight*scale;
      g.drawImage(hero,ix+(S-dw)*0.34,iy-S*0.06,dw,dh);
      let fade=g.createLinearGradient(ix,0,ix+PHOTO,0); fade.addColorStop(0,'rgba(23,0,6,.05)'); fade.addColorStop(.7,'rgba(42,0,15,.18)'); fade.addColorStop(1,'rgba(42,0,15,.55)'); g.fillStyle=fade; g.fillRect(ix,iy,PHOTO,PHOTO); g.restore();
      g.fillStyle='#ec0050'; g.fillRect(ix+PHOTO-2,iy,3,ih);
      g.save(); g.shadowColor='rgba(236,0,80,.9)'; g.shadowBlur=18; g.fillRect(ix+PHOTO-2,iy,3,ih); g.restore();
    }
    const L=ix+PHOTO+56;
    g.fillStyle='#e4afbf'; g.font="700 19px 'Space Mono',monospace"; g.fillText('TSUKUMO99   ·   WORLD TOUR 2026',L,iy+56);
    g.save(); g.shadowColor='rgba(236,0,80,.5)'; g.shadowBlur=22; g.fillStyle='#ec0050'; g.font="italic 700 120px 'Oswald',sans-serif"; g.fillText('DiŹ',L,iy+206); g.restore();
    g.strokeStyle='rgba(255,134,189,.16)'; g.lineWidth=1; g.beginPath(); g.moveTo(L,iy+256); g.lineTo(STUB-52,iy+256); g.stroke();
    const c1=L,c2=L+470,gy0=iy+308,step=80;
    const Lcol=[['CITY',s.city.en,false],['VENUE',venueNameOnly(s.venue.en),false],['ZONE',z.rank,false],['ATTENDEE',tkt.name,false]];
    const Rcol=[['DATE',s.date,false],['DOORS / SHOW',times.doors+' · '+times.start,false],['TIER',z.tier,true],['SEAT',formatSeat(tkt.seat,'en'),false]];
    const drawCol=(col,cx,maxWidth,baseSize)=>{ let yy=gy0; col.forEach(r=>{ g.fillStyle='#c98aa0'; g.font="700 15px 'Space Mono',monospace"; g.fillText(r[0],cx,yy); g.fillStyle=r[2]?'#ec0050':'#fff4f7'; if(r[0]==='VENUE'){wrapCanvasText(g,r[1],maxWidth,18,2).forEach((line,i)=>g.fillText(fitCanvasText(g,line,maxWidth,18),cx,yy+30+i*21));}else g.fillText(fitCanvasText(g,r[1],maxWidth,baseSize),cx,yy+38); yy+=step; }); };
    drawCol(Lcol,c1,c2-c1-42,34); drawCol(Rcol,c2,STUB-c2-50,32);
    g.fillStyle='#ec0050'; g.font="700 15px 'Space Mono',monospace"; g.fillText('UNOFFICIAL / FAN-MADE',c1,iy+ih-26);
    g.strokeStyle='rgba(255,244,247,.5)'; g.lineWidth=2; g.setLineDash([14,12]); g.beginPath(); g.moveTo(STUB,iy+18); g.lineTo(STUB,iy+ih-18); g.stroke(); g.setLineDash([]);
    g.save(); g.globalCompositeOperation='destination-out'; g.beginPath(); g.arc(STUB,iy,22,0,7); g.fill(); g.beginPath(); g.arc(STUB,iy+ih,22,0,7); g.fill(); g.restore();
    const seed=seedNo(tkt.no),bLeft=STUB+52,bRight=ix+iw-96,sc=(bLeft+bRight)/2;
    g.textAlign='center'; g.fillStyle='#ff86bd'; g.font="700 24px 'Space Mono',monospace"; g.fillText('ADMIT ONE',sc,iy+72);
    g.fillStyle='#c98aa0'; g.font="700 14px 'Space Mono',monospace"; g.fillText('TSUKUMO99 · DiŹ TOUR',sc,iy+100);
    const bTop=iy+170,bH=300; let bx=bLeft,k=0; g.fillStyle='#fff4f7';
    while(bx<bRight){ const w=3+((seed*(k+7))%6); if(k%2===0)g.fillRect(bx,bTop,w,bH); bx+=w+3; k++; }
    g.fillStyle='#fff4f7'; g.font="700 17px 'Space Mono',monospace"; g.fillText(tkt.no,sc,bTop+bH+42);
    g.save(); g.translate(ix+iw-30,iy+ih/2); g.rotate(-Math.PI/2); g.fillStyle='rgba(255,134,189,.45)'; g.font="700 13px 'Space Mono',monospace"; g.fillText('WORLD TOUR 2026',0,0); g.restore();
    g.textAlign='left'; g.restore();
    g.save(); roundRect(g,M,M,W-2*M,H-2*M,R); g.strokeStyle='#ff86bd'; g.lineWidth=5; g.stroke(); g.restore();
    return c;
  }
  function download(){ const tkt=state.ticket; if(!tkt)return; const c=drawTicketCanvas(tkt); c.toBlob(bl=>{ const url=URL.createObjectURL(bl); const a=document.createElement('a'); a.href=url; a.download=tkt.no+'.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000); },'image/png'); }

  /* ---------- actions ---------- */
  function pickStop(i){ listY=window.scrollY; state.step='zone'; state.stopIndex=i; state.zoneId=null; render(); top(); }
  function pickZone(id){ state.step='name'; state.zoneId=id; render(); top(); }
  function backToStop(){ state.step='stop'; state.zoneId=null; render(); window.scrollTo({top:listY,behavior:'instant'}); }
  function backToZone(){ state.step='zone'; render(); top(); }
  function showDownloadHint(dialog,visible){
    dialog.querySelector('.review-content').inert=visible;
    dialog.querySelector('.review-hint').hidden=!visible;
    dialog.setAttribute('aria-labelledby',visible?'reviewDownloadHint':'paymentConfirmTitle');
    window.frameElement?.classList.toggle('reading-download-hint',visible);
  }
  function dismissDownloadHint(){
    var dialog=flow.querySelector('.payment-confirm-dialog');
    state.hintRead=true;
    showDownloadHint(dialog,false);
    dialog.querySelector('[data-act="cancel-payment"]').focus({preventScroll:true});
  }
  function openPaymentConfirm(){
    if(!state.zoneId || !state.name.trim() || state.paymentLoading)return;
    var dialog=flow.querySelector('.payment-confirm-dialog');
    dialog.querySelector('.payment-confirm-name').textContent=state.name.trim();
    showDownloadHint(dialog,!state.hintRead);
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function beginPayment(){
    if(!state.hintRead || state.paymentLoading || !state.zoneId || !state.name.trim())return;
    state.paymentLoading=true;
    flow.querySelector('.payment-confirm-actions').hidden=true;
    flow.querySelector('.payment-processing').hidden=false;
    window.setTimeout(issue,700);
  }
  function issue(){
    if(!state.zoneId || !state.name.trim()) return;
    var s=STOPS[state.stopIndex], z=ZONES.filter(function(x){return x.id===state.zoneId;})[0];
    var r=function(n){return Math.floor(Math.random()*Math.pow(10,n)).toString().padStart(n,'0');};
    var seat=assignSeat(z);
    flow.querySelector('.payment-confirm-dialog').close();
    state.ticket={ stopIndex:state.stopIndex, zoneId:z.id, name:state.name.trim(), no:'ZL-DIZ-'+s.code+z.code+'-'+r(4), seat:seat };
    state.paymentLoading=false; state.step='ticket'; render(); top();
  }
  // Reopening TICKET from the site starts a new purchase. Browser Back keeps the issued ticket.
  window.addEventListener('dizsectionshow',function(e){
    if(state.step!=='ticket'||!e.detail?.viaLink)return;
    state.step='stop';state.stopIndex=null;state.zoneId=null;state.name='';state.ticket=null;state.hintRead=false;
    render();top();
  });
  function updateIssue(){
    var btn=flow.querySelector('[data-act="issue"]'); if(!btn) return;
    var can=!!state.zoneId && state.name.trim().length>0;
    btn.disabled=!can;
  }

  function stepperHTML(){
    var lang=state.lang,p=T[lang],current=STEPKEYS.indexOf(state.step);
    var lead=state.step==='stop'?'<h1>TICKET</h1>':'<a class="return-link tk-home" href="index.html#hero">'+p.home+'</a>';
    if(state.step==='zone'||state.step==='name'){
      var toStop=state.step==='zone',label=toStop?p.backStop:p.backZone;
      lead='<button class="return-link" data-act="'+(toStop?'back-stop':'back-zone')+'" aria-label="'+label+'">'
        +'<span>'+label+'</span><span class="tk-short">'+p.back+'</span></button>';
    }
    return '<div class="tk-progress"><div class="tk-band">'+lead+'<ol class="tk-steps">'+STEPLABELS[lang].map(function(label,i){
      return '<li'+(i===current?' aria-current="step"':i<current?' class="passed"':'')+'><span>'+label+'</span></li>';
    }).join('')+'</ol></div></div>';
  }
  function dateHTML(date){
    return '<time class="tour-date" aria-label="'+date+'" datetime="'+date.replaceAll('.','-')+'"><span>'+date.slice(0,4)+'</span>'+date.slice(5)+'</time>';
  }
  function renderStop(){
    var lang=state.lang,p=T[lang];
    var regions=CONTINENTS.map(function(c){
      return '<button data-act="region" data-id="'+c.id+'" aria-pressed="'+(state.region===c.id)+'">'+c.name[lang]+'</button>';
    }).join('');
    var rows=STOPS.map(function(s,i){
      if(s.continent!==state.region)return '';
      var city=s.city[lang];
      return '<button class="tour-row" data-act="stop" data-i="'+i+'">'
        +'<span class="tour-place"><strong>'+esc(city)+'</strong>'
        +'<span class="tour-venue">'+esc(venueNameOnly(s.venue[lang]))+'</span></span>'
        +dateHTML(s.date)+'</button>';
    }).join('');
    return '<div class="tour-layout"><nav class="continent-nav" aria-label="'+p.region+'">'+regions+'</nav><section class="tour-list">'+rows+'</section></div>';
  }
  function showHeader(s){
    var lang=state.lang;
    return '<div class="tk-show"><div><h1 class="tk-heading">'+esc(s.city[lang])+'</h1><p class="tk-meta">'+esc(venueNameOnly(s.venue[lang]))+'</p></div>'+dateHTML(s.date)+'</div>';
  }
  function renderZone(t){
    var lang=state.lang;
    var tiers=ZONES.map(function(z){
      return '<button class="tier-option" data-act="zone" data-id="'+z.id+'"><strong>'+esc(z.name[lang])+'</strong><span>'+formatPrice(z.price)+'</span></button>';
    }).join('');
    return showHeader(STOPS[state.stopIndex])+'<p class="tk-prompt">'+t.seat+'</p>'
      +'<div class="tk-options">'+tiers+'</div><p class="tk-note">'+esc(ZONES.find(function(z){return z.notice;}).notice[lang])+'</p>'
      +notes(t,t.rules);
  }
  function notes(t,lines){
    return '<details class="tk-rules"><summary>'+t.rulesTitle+'</summary><ul>'
      +lines.map(function(line){return '<li>'+esc(line)+'</li>';}).join('')+'</ul></details>';
  }
  function renderName(t){
    var lang=state.lang,s=STOPS[state.stopIndex],z=ZONES.find(function(z){return z.id===state.zoneId;});
    // Payment fields are decorative. They have no form, submission target or state binding.
    return showHeader(s)+'<div class="tier-option"><strong>'+esc(z.name[lang])+'</strong><span>'+formatPrice(z.price)+'</span></div>'
      +'<label class="tk-name">'+esc(t.nameLabel)+'<input data-act="name" required maxlength="32" autocomplete="off" value="'+esc(state.name)+'" placeholder="'+esc(t.namePlaceholder)+'"></label>'
      +'<fieldset class="ticket-payment-form"><legend>'+t.paymentTitle+' <small>'+t.optional+'</small></legend>'
      +'<label>'+esc(t.cardLabel)+'<input data-pay-field="card" inputmode="numeric" autocomplete="off" placeholder="'+esc(t.cardPlaceholder)+'"></label>'
      +'<div class="ticket-payment-pair"><label>'+t.expiryLabel+'<input data-pay-field="expiry" autocomplete="off" placeholder="MM/YY"></label>'
      +'<label>'+t.cvvLabel+'<input data-pay-field="cvv" inputmode="numeric" autocomplete="off" placeholder="000"></label></div></fieldset>'
      +'<button class="primary-action" data-act="issue"'+(state.name.trim()?'':' disabled')+'>'+t.review+'</button>'
      +notes(t,[t.assignBody,t.paymentPrivacy])
      +renderReview(t,s,z,lang);
  }
  function renderReview(t,s,z,lang){
    return '<dialog class="payment-confirm-dialog" aria-labelledby="paymentConfirmTitle">'
      +'<div class="review-content">'
      +'<header class="review-header"><h2 id="paymentConfirmTitle">'+t.review+'</h2><span>TSUKUMO99</span></header>'
      +'<div class="review-cover"><img src="'+hero.getAttribute('src')+'" crossorigin="anonymous" alt="">'
      +'<strong>DiŹ</strong><span>WORLD TOUR 2026</span></div>'
      +'<section class="review-paper">'
      +'<div class="review-show"><strong>'+esc(s.city[lang])+'</strong><time datetime="'+s.date.replaceAll('.','-')+'">'+s.date+'</time></div>'
      +'<p>'+esc(venueNameOnly(s.venue[lang]))+'</p>'
      +'<dl><div><dt>'+t.lblName+'</dt><dd class="payment-confirm-name" dir="auto"></dd></div>'
      +'<div><dt>'+t.lblTier+'</dt><dd>'+esc(z.name[lang])+'</dd></div>'
      +'<div class="review-total"><dt>'+t.total+'</dt><dd>'+formatPrice(z.price)+'</dd></div></dl></section>'
      +'<div class="review-controls">'
      +'<div class="payment-confirm-actions"><button data-act="cancel-payment">'+t.paymentCancel+'</button><button data-act="confirm-payment">'+t.pay+'</button></div>'
      +'<div class="payment-processing" role="status" hidden><i></i><strong>'+t.loading+'</strong></div>'
      +'</div></div>'
      +'<div class="review-hint" hidden><div>'
      +'<svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>'
      +'<p id="reviewDownloadHint">'+esc(t.downloadHint)+'</p>'
      +'<button type="button" data-act="acknowledge">'+t.acknowledge+'</button>'
      +'</div></div></dialog>';
  }
  function renderTicket(t){
    var lang=state.lang,tk=state.ticket,s=STOPS[tk.stopIndex],z=ZONES.find(function(z){return z.id===tk.zoneId;}),times=showTimes(s);
    var fields=[[t.time,times.doors+' / '+times.start],[t.lblTier,z.name[lang]],[t.lblSeat,formatSeat(tk.seat,lang)],[t.lblName,tk.name]];
    return '<h1 class="tk-heading">'+t.ready+'</h1><article class="tk-stub"><strong>DiŹ　·　'+esc(s.city[lang])+'</strong>'
     +'<p>'+s.date+' · '+esc(venueNameOnly(s.venue[lang]))+'</p><dl>'+fields.map(function(f){return '<div><dt>'+esc(f[0])+'</dt><dd>'+esc(f[1])+'</dd></div>';}).join('')+'</dl><small>'+tk.no+'</small></article>'
     +'<button class="primary-action" data-act="download" aria-describedby="ticketDownloadHint">'+t.download+'</button>'
     +'<p class="tk-note" id="ticketDownloadHint">'+esc(t.downloadHint.replaceAll('\n',''))+'</p>';
  }

  function render(){
    var t=T[state.lang], body;
    if(state.step==='stop') body=renderStop();
    else if(state.step==='zone') body=renderZone(t);
    else if(state.step==='name') body=renderName(t);
    else body=renderTicket(t);
    flow.innerHTML='<div class="'+(state.step==='stop'?'tk-tour':'tk-detail')+'">'+stepperHTML()+body+'</div>';
    wire();
  }

  function wire(){
    var els=flow.querySelectorAll('[data-act]');
    for(var i=0;i<els.length;i++){ (function(el){
      var act=el.getAttribute('data-act');
      if(act==='region') el.onclick=function(){
        if(el.dataset.id===state.region)return;
        state.region=el.dataset.id;
        var y=flow.querySelector('.tour-layout').getBoundingClientRect().top+window.scrollY-flow.querySelector('.tk-progress').getBoundingClientRect().bottom;
        render();
        window.scrollTo({top:Math.min(y,window.scrollY),behavior:'instant'});
        flow.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      };
      else if(act==='stop') el.onclick=function(){ pickStop(+el.getAttribute('data-i')); };
      else if(act==='zone') el.onclick=function(){ pickZone(el.getAttribute('data-id')); };
      else if(act==='back-stop') el.onclick=backToStop;
      else if(act==='back-zone') el.onclick=backToZone;
      else if(act==='issue') el.onclick=openPaymentConfirm;
      else if(act==='acknowledge') el.onclick=dismissDownloadHint;
      else if(act==='confirm-payment') el.onclick=beginPayment;
      else if(act==='cancel-payment') el.onclick=function(){el.closest('dialog').close();};
      else if(act==='download') el.onclick=download;
      else if(act==='name'){ el.oninput=function(){ state.name=el.value; updateIssue(); }; el.onkeydown=function(e){ if(e.key==='Enter'&&!e.isComposing){e.preventDefault();openPaymentConfirm();} }; }
    })(els[i]); }
    var dialog=flow.querySelector('.payment-confirm-dialog');
    if(dialog){
      dialog.oncancel=function(e){
        if(state.paymentLoading||!state.hintRead)e.preventDefault();
        if(!state.hintRead)dismissDownloadHint();
      };
      dialog.onclose=function(){
        window.frameElement?.classList.remove('reading-download-hint');
        if(state.step==='name')flow.querySelector('[data-act="issue"]').focus({preventScroll:true});
      };
    }
  }

  window.DiZTicketLang=function(l){ state.lang=l; render(); };
  render();
})();
