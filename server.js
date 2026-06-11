const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const BOARD_SIZE = 40;
const INITIAL_MONEY = 1500;
const GO_MONEY = 200;
const JAIL_POS = 10;
const GO_TO_JAIL_POS = 30;
const FREE_PARKING_POS = 20;
const JAIL_FINE = 50;
const MAX_JAIL_TURNS = 3;

// --- Board Definition ---
const spaces = [
  { type: 'go', name: 'মুক্তি ও গণতন্ত্র তোরণ' },
  { type: 'property', name: 'মধুর ক্যান্টিন', price: 60, color: '#8B4513', rent: [2,10,30,90,160,250], buildCost: 50 },
  { type: 'chance', name: 'সুযোগ গ্রহণ' },
  { type: 'property', name: 'ডাকসু ভবন', price: 60, color: '#8B4513', rent: [4,20,60,180,320,450], buildCost: 50 },
  { type: 'tax', name: 'সেমিস্টার ফি', taxType: 'semester' },
  { type: 'station', name: 'হাকিম চত্বর', price: 200 },
  { type: 'property', name: 'চারুকলা', price: 100, color: '#87CEEB', rent: [6,30,90,270,400,550], buildCost: 50 },
  { type: 'community', name: 'ভাগ্য পরীক্ষা' },
  { type: 'property', name: 'সামাজিক বিজ্ঞান ভবন', price: 100, color: '#87CEEB', rent: [6,30,90,270,400,550], buildCost: 50 },
  { type: 'property', name: 'কলা ভবন', price: 120, color: '#87CEEB', rent: [8,40,100,300,450,600], buildCost: 50 },
  { type: 'jail_visit', name: 'প্রক্টর অফিস' },
  { type: 'property', name: 'মোকাররম ভবন', price: 140, color: '#FFC0CB', rent: [10,50,150,450,625,750], buildCost: 100 },
  { type: 'utility', name: 'সেন্ট্রাল মেডিকেল সেন্টার', price: 150 },
  { type: 'property', name: 'কাজী মোতাহার হোসেন ভবন', price: 140, color: '#FFC0CB', rent: [10,50,150,450,625,750], buildCost: 100 },
  { type: 'property', name: 'বিজ্ঞান লাইব্রেরি', price: 160, color: '#FFC0CB', rent: [12,60,180,500,700,900], buildCost: 100 },
  { type: 'station', name: 'দোয়েল চত্বর', price: 200 },
  { type: 'property', name: 'কেন্দ্রীয় খেলার মাঠ', price: 180, color: '#FFA500', rent: [14,70,200,550,750,950], buildCost: 100 },
  { type: 'chance', name: 'সুযোগ গ্রহণ' },
  { type: 'property', name: 'জিমনেশিয়াম', price: 180, color: '#FFA500', rent: [14,70,200,550,750,950], buildCost: 100 },
  { type: 'property', name: 'সুইমিং পুল', price: 200, color: '#FFA500', rent: [16,80,220,600,800,1000], buildCost: 100 },
  { type: 'free_parking', name: 'টিএসসির আড্ডা' },
  { type: 'property', name: 'আর সি মজুমদার অডিটরিয়াম', price: 220, color: '#FF0000', rent: [18,90,250,700,875,1050], buildCost: 150 },
  { type: 'community', name: 'ভাগ্য পরীক্ষা' },
  { type: 'property', name: 'মুজফ্ফর আহমেদ চৌধুরী অডিটরিয়াম', price: 220, color: '#FF0000', rent: [18,90,250,700,875,1050], buildCost: 150 },
  { type: 'property', name: 'টিএসসি অডিটরিয়াম', price: 240, color: '#FF0000', rent: [20,100,300,750,925,1100], buildCost: 150 },
  { type: 'station', name: 'ভিসি চত্বর', price: 200 },
  { type: 'property', name: 'সিনেট ভবন', price: 260, color: '#FFFF00', rent: [22,110,330,800,975,1150], buildCost: 150 },
  { type: 'property', name: 'ভিসি বাংলো', price: 260, color: '#FFFF00', rent: [22,110,330,800,975,1150], buildCost: 150 },
  { type: 'utility', name: 'কেন্দ্রীয় গ্রন্থাগার', price: 150 },
  { type: 'property', name: 'রেজিস্ট্রার বিল্ডিং', price: 280, color: '#FFFF00', rent: [24,120,360,850,1025,1200], buildCost: 150 },
  { type: 'go_to_jail', name: 'প্রক্টরের ডাক!' },
  { type: 'property', name: 'বিজনেস ফ্যাকাল্টি', price: 300, color: '#008000', rent: [26,130,390,900,1100,1275], buildCost: 200 },
  { type: 'property', name: 'টিএসসি মূল ভবন', price: 300, color: '#008000', rent: [26,130,390,900,1100,1275], buildCost: 200 },
  { type: 'chance', name: 'সুযোগ গ্রহণ' },
  { type: 'property', name: 'ঢাকা বিশ্ববিদ্যালয় ক্লাব', price: 320, color: '#008000', rent: [28,150,450,1000,1200,1400], buildCost: 200 },
  { type: 'station', name: 'মল চত্বর', price: 200 },
  { type: 'community', name: 'ভাগ্য পরীক্ষা' },
  { type: 'property', name: 'আইবিএ (IBA)', price: 350, color: '#00008B', rent: [35,175,500,1100,1300,1500], buildCost: 200 },
  { type: 'tax', name: 'হল ফি', taxType: 'hall' },
  { type: 'property', name: 'কার্জন হল', price: 400, color: '#00008B', rent: [50,200,600,1400,1700,2000], buildCost: 200 }
];

// ---- Card decks ----
const chanceCards = [
  { desc: 'মুক্তি ও গণতন্ত্র তোরণে যাও। পকেট মানি ২০০ টাকা নাও।', action: 'move_to_go' },
  { desc: 'টিএসসি মূল ভবনে যাও। পথে তোরণ পার হলে ২০০ টাকা নাও।', action: 'move_to', pos: 32, collectGo: true },
  { desc: 'আইবিএ-তে যাও।', action: 'move_to', pos: 37 },
  { desc: 'মধুর ক্যান্টিনে যাও। পথে তোরণ পার হলে ২০০ টাকা নাও।', action: 'move_to', pos: 1, collectGo: true },
  { desc: 'নিকটস্থ চত্বরে যাও। দ্বিগুণ ভাড়া দাও।', action: 'nearest_station', doubleRent: true },
  { desc: 'নিকটস্থ চত্বরে যাও। দ্বিগুণ ভাড়া দাও।', action: 'nearest_station', doubleRent: true },
  { desc: 'নিকটস্থ ইউটিলিটিতে যাও। ডাইস × ১০ ভাড়া।', action: 'nearest_utility' },
  { desc: 'ব্যাংক থেকে গবেষণা অনুদান ৫০০ টাকা নাও।', action: 'money', amount: 500 },
  { desc: 'প্রক্টরের অনুমতিপত্র পেয়েছ।', action: 'jail_card' },
  { desc: '৩ ঘর পিছিয়ে যাও।', action: 'move_back', steps: 3 },
  { desc: 'প্রক্টরের ডাক! জেলে যাও।', action: 'go_to_jail' },
  { desc: 'প্রতি টং ২৫০, ক্যাফেটেরিয়া ১০০০ টাকা সংস্কার খরচ।', action: 'repair', perTong: 250, perCafe: 1000 },
  { desc: 'মোটরসাইকেল পার্কিং জরিমানা ১৫০ টাকা দাও।', action: 'money', amount: -150 },
  { desc: 'দোয়েল চত্বরে যাও। পথে ২০০ নাও।', action: 'move_to', pos: 15, collectGo: true },
  { desc: 'ডাকসু চেয়ারম্যান নির্বাচিত! সবাইকে ৫০ টাকা দাও।', action: 'give_all', amount: 50 },
  { desc: 'শিক্ষাবৃত্তি ১৫০ টাকা নাও।', action: 'money', amount: 150 }
];

const communityCards = [
  { desc: 'মুক্তি ও গণতন্ত্র তোরণে যাও। ২০০ টাকা নাও।', action: 'move_to_go' },
  { desc: 'ব্যাংকের ভুলে ২০০ টাকা লাভ।', action: 'money', amount: 200 },
  { desc: 'মেডিকেল সেন্টার খরচ ৫০০ টাকা দাও।', action: 'money', amount: -500 },
  { desc: 'পুরনো বই বিক্রি ৫০০ টাকা পেয়েছ।', action: 'money', amount: 500 },
  { desc: 'প্রক্টরের অনুমতিপত্র পেয়েছ।', action: 'jail_card' },
  { desc: 'প্রক্টরের ডাক! জেলে যাও।', action: 'go_to_jail' },
  { desc: 'শিক্ষাবৃত্তি পরিপক্ক ১০০০ টাকা নাও।', action: 'money', amount: 1000 },
  { desc: 'সেমিস্টার ফি রিফান্ড ২০০ টাকা নাও।', action: 'money', amount: 200 },
  { desc: 'জন্মদিন! সবাই থেকে ১০০ টাকা নাও।', action: 'collect_all', amount: 100 },
  { desc: 'বীমা দাবি ১০০০ টাকা নাও।', action: 'money', amount: 1000 },
  { desc: 'হাসপাতাল খরচ ১০০০ টাকা দাও।', action: 'money', amount: -1000 },
  { desc: 'সেমিস্টার ফি ৫০০ টাকা দাও।', action: 'money', amount: -500 },
  { desc: 'প্রাইভেট টিউশন ২৫০ টাকা আয়।', action: 'money', amount: 250 },
  { desc: 'ক্যাম্পাস উন্নয়ন চাঁদা (টং ৪০০, ক্যাফে ১১৫০)।', action: 'repair', perTong: 400, perCafe: 1150 },
  { desc: 'সাংস্কৃতিক প্রতিযোগিতায় দ্বিতীয়, ১০০ টাকা নাও।', action: 'money', amount: 100 },
  { desc: 'আত্মীয় থেকে ১০০০ টাকা উপহার।', action: 'money', amount: 1000 }
];

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// ---- Game State ----
let rooms = {};

function getPublicGameState(room) {
  const game = rooms[room];
  return {
    players: game.players,
    spaces: spaces.map(s => ({
      ...s,
      owner: s.owner,
      buildings: s.buildings || 0,
      cafeteria: s.cafeteria || false
    })),
    currentTurn: game.currentTurn,
    order: game.order,
    freeParkingMoney: game.freeParkingMoney,
    log: game.log.slice(-20),
    state: game.state
  };
}

function advanceTurn(room) {
  const game = rooms[room];
  let next = (game.currentTurn + 1) % game.order.length;
  let tries = 0;
  while (game.players[game.order[next]]?.bankrupt && tries < game.order.length) {
    next = (next + 1) % game.order.length;
    tries++;
  }
  game.currentTurn = next;
}

// ---- Socket.IO Logic ----
io.on('connection', socket => {
  console.log('connected:', socket.id);

  socket.on('join', (room) => {
    socket.join(room);
    if (!rooms[room]) {
      rooms[room] = {
        players: {},
        order: [],
        currentTurn: 0,
        state: 'waiting',
        freeParkingMoney: 0,
        chanceDeck: [...chanceCards],
        communityDeck: [...communityCards],
        log: [],
        auction: null
      };
    }
    const game = rooms[room];
    if (Object.keys(game.players).length >= 4) return;
    const colors = ['#E74C3C', '#3498DB', '#2ECC71', '#F1C40F'];
    const colorIndex = Object.keys(game.players).length;
    game.players[socket.id] = {
      id: socket.id,
      name: `Player ${colorIndex+1}`,
      color: colors[colorIndex],
      money: INITIAL_MONEY,
      position: 0,
      properties: [],
      jailCards: 0,
      inJail: false,
      jailTurns: 0,
      bankrupt: false
    };
    game.order.push(socket.id);
    game.log.push(`${game.players[socket.id].name} যোগ দিয়েছে।`);
    io.to(room).emit('update', getPublicGameState(room));
  });

  socket.on('startGame', () => {
    const room = Object.keys(rooms).find(r => rooms[r].order.includes(socket.id));
    if (!room) return;
    const game = rooms[room];
    if (game.state !== 'waiting') return;
    if (Object.keys(game.players).length < 2) return;
    game.state = 'playing';
    shuffle(game.order);
    game.currentTurn = 0;
    game.log.push('খেলা শুরু হয়েছে!');
    io.to(room).emit('update', getPublicGameState(room));
  });

  socket.on('roll', () => {
    const room = Object.keys(rooms).find(r => rooms[r].order.includes(socket.id));
    if (!room) return;
    const game = rooms[room];
    if (game.state !== 'playing') return;
    const playerId = game.order[game.currentTurn];
    if (playerId !== socket.id) return;
    const player = game.players[playerId];
    if (player.bankrupt) return;
    const d1 = Math.floor(Math.random()*6)+1;
    const d2 = Math.floor(Math.random()*6)+1;
    const steps = d1+d2;
    const isDouble = d1===d2;
    // Handle jail
    if (player.inJail) {
      if (isDouble) {
        player.inJail = false;
        player.jailTurns = 0;
        game.log.push(`${player.name} জোড়া ছক্কায় জেল থেকে মুক্তি পেয়েছে।`);
        io.to(room).emit('diceResult', { dice: [d1,d2], playerId, jailEscape: true });
      } else {
        player.jailTurns++;
        if (player.jailTurns >= MAX_JAIL_TURNS) {
          if (player.money >= JAIL_FINE) {
            player.money -= JAIL_FINE;
            player.inJail = false;
            player.jailTurns = 0;
            game.log.push(`${player.name} জরিমানা দিয়ে জেল থেকে বের হলো।`);
          } else if (player.jailCards > 0) {
            player.jailCards--;
            player.inJail = false;
            player.jailTurns = 0;
            game.log.push(`${player.name} অনুমতিপত্র ব্যবহার করে জেল থেকে বের হলো।`);
          } else {
            // Bankrupt? We'll handle later.
            player.money -= JAIL_FINE; // might go negative
            player.inJail = false;
            player.jailTurns = 0;
            game.log.push(`${player.name} জরিমানা দিয়ে জেল থেকে বের হলো (টাকা ঋণাত্মক)।`);
          }
        } else {
          game.log.push(`${player.name} জেলে আছে (${player.jailTurns}/${MAX_JAIL_TURNS})।`);
          io.to(room).emit('diceResult', { dice: [d1,d2], playerId, jailStay: true });
          advanceTurn(room);
          io.to(room).emit('update', getPublicGameState(room));
          return;
        }
      }
    }
    // Normal move
    const oldPos = player.position;
    const newPos = (oldPos + steps) % BOARD_SIZE;
    player.position = newPos;
    // Passing GO check (only if moved forward)
    if (newPos < oldPos && steps > 0) {
      player.money += GO_MONEY;
      game.log.push(`${player.name} তোরণ পার হয়ে ২০০ টাকা পেয়েছে।`);
    }
    const space = spaces[newPos];
    io.to(room).emit('diceResult', { dice: [d1,d2], playerId, newPos });
    // Process space
    processSpace(room, player, space, steps, d1+d2);
    // Check bankruptcy
    if (player.money < 0) {
      handleBankruptcy(room, player);
    }
    advanceTurn(room);
    io.to(room).emit('update', getPublicGameState(room));
  });

  socket.on('buyProperty', () => {
    const room = Object.keys(rooms).find(r => rooms[r].order.includes(socket.id));
    if (!room) return;
    const game = rooms[room];
    const player = game.players[socket.id];
    if (!player || player.bankrupt) return;
    const pos = player.position;
    const space = spaces[pos];
    if ((space.type === 'property' || space.type === 'station' || space.type === 'utility') && !space.owner) {
      if (player.money >= space.price) {
        player.money -= space.price;
        space.owner = socket.id;
        player.properties.push(pos);
        game.log.push(`${player.name} ${space.name} কিনেছে ${space.price} টাকায়।`);
        io.to(room).emit('update', getPublicGameState(room));
      }
    }
  });

  // Auction: player declines to buy -> startAuction
  socket.on('startAuction', (pos) => {
    const room = Object.keys(rooms).find(r => rooms[r].order.includes(socket.id));
    if (!room) return;
    const game = rooms[room];
    if (game.auction) return; // already running
    const space = spaces[pos];
    if (!space || space.owner) return;
    game.auction = {
      pos,
      highestBid: 0,
      highestBidder: null,
      participants: Object.values(game.players).filter(p => !p.bankrupt),
      currentBidderIdx: 0,
      timer: 7,
      interval: null
    };
    game.log.push(`${space.name} এর জন্য অকশন শুরু! প্রারম্ভিক মূল্য ১ টাকা।`);
    io.to(room).emit('auctionStart', { pos, time: 7 });
    // Timer logic
    game.auction.interval = setInterval(() => {
      game.auction.timer--;
      if (game.auction.timer <= 0) {
        clearInterval(game.auction.interval);
        if (game.auction.highestBidder) {
          const winner = game.players[game.auction.highestBidder];
          winner.money -= game.auction.highestBid;
          space.owner = game.auction.highestBidder;
          winner.properties.push(game.auction.pos);
          game.log.push(`${winner.name} অকশনে ${space.name} জিতেছে ${game.auction.highestBid} টাকায়।`);
        } else {
          game.log.push(`${space.name} অকশন ব্যর্থ, কেউ কেনেনি।`);
        }
        game.auction = null;
        io.to(room).emit('auctionEnd', { pos, winner: game.auction?.highestBidder || null });
        io.to(room).emit('update', getPublicGameState(room));
      } else {
        io.to(room).emit('auctionTick', game.auction.timer);
      }
    }, 1000);
    io.to(room).emit('update', getPublicGameState(room));
  });

  socket.on('bid', (amount) => {
    const room = Object.keys(rooms).find(r => rooms[r].order.includes(socket.id));
    if (!room) return;
    const game = rooms[room];
    if (!game.auction) return;
    const player = game.players[socket.id];
    if (!player || player.bankrupt) return;
    if (amount > game.auction.highestBid && amount <= player.money) {
      game.auction.highestBid = amount;
      game.auction.highestBidder = socket.id;
      game.auction.timer = 7; // reset timer on new bid
      game.log.push(`${player.name} ${amount} টাকা বিড করেছে।`);
      io.to(room).emit('auctionBid', { bidder: socket.id, amount, time: game.auction.timer });
    }
  });

  // Trade
  socket.on('trade', (data) => {
    const room = Object.keys(rooms).find(r => rooms[r].order.includes(socket.id));
    if (!room) return;
    io.to(data.to).emit('tradeOffer', { from: socket.id, ...data });
  });

  socket.on('acceptTrade', (offer) => {
    const room = Object.keys(rooms).find(r => rooms[r].order.includes(socket.id));
    if (!room) return;
    const game = rooms[room];
    const fromPlayer = game.players[offer.from];
    const toPlayer = game.players[socket.id];
    if (!fromPlayer || !toPlayer || fromPlayer.bankrupt || toPlayer.bankrupt) return;
    // Validate trade conditions: no built properties can be traded
    const invalid = [...offer.offerProperties, ...offer.requestProperties].some(pos => {
      const s = spaces[pos];
      return s.type === 'property' && (s.buildings > 0 || s.cafeteria);
    });
    if (invalid) return;
    // Execute trade
    offer.offerProperties.forEach(pos => {
      spaces[pos].owner = socket.id;
      fromPlayer.properties = fromPlayer.properties.filter(p => p !== pos);
      toPlayer.properties.push(pos);
    });
    offer.requestProperties.forEach(pos => {
      spaces[pos].owner = offer.from;
      toPlayer.properties = toPlayer.properties.filter(p => p !== pos);
      fromPlayer.properties.push(pos);
    });
    fromPlayer.money += offer.requestMoney - offer.offerMoney;
    toPlayer.money += offer.offerMoney - offer.requestMoney;
    if (offer.offerJailCard) { fromPlayer.jailCards--; toPlayer.jailCards++; }
    if (offer.requestJailCard) { toPlayer.jailCards--; fromPlayer.jailCards++; }
    game.log.push(`${fromPlayer.name} এবং ${toPlayer.name} ট্রেড সম্পন্ন করেছে।`);
    io.to(room).emit('update', getPublicGameState(room));
  });

  socket.on('dropOut', () => {
    const room = Object.keys(rooms).find(r => rooms[r].order.includes(socket.id));
    if (!room) return;
    const game = rooms[room];
    const player = game.players[socket.id];
    if (!player) return;
    player.bankrupt = true;
    player.properties.forEach(pos => { spaces[pos].owner = null; });
    player.properties = [];
    game.log.push(`${player.name} ভার্সিটি ড্রপ করেছে।`);
    io.to(room).emit('update', getPublicGameState(room));
  });

  socket.on('disconnect', () => {
    // Handle if needed
  });
});

function processSpace(room, player, space, diceSum, totalDice) {
  const game = rooms[room];
  const roomId = room;
  if (space.type === 'go') {
    player.money += GO_MONEY;
    game.log.push(`${player.name} তোরণে অবতরণ করে অতিরিক্ত ২০০ পেয়েছে।`);
  } else if (space.type === 'tax') {
    if (space.taxType === 'semester') {
      const tax = Math.floor(player.money * 0.1);
      player.money -= tax;
      game.log.push(`${player.name} সেমিস্টার ফি বাবদ ${tax} টাকা দিয়েছে।`);
    } else if (space.taxType === 'hall') {
      player.money -= 75;
      game.log.push(`${player.name} হল ফি ৭৫ টাকা দিয়েছে।`);
    }
    game.freeParkingMoney += (space.taxType === 'semester' ? Math.floor(player.money * 0.1) : 75);
  } else if (space.type === 'go_to_jail') {
    player.position = JAIL_POS;
    player.inJail = true;
    player.jailTurns = 0;
    game.log.push(`${player.name} প্রক্টরের ডাকে জেলে গেছে!`);
  } else if (space.type === 'chance') {
    const card = game.chanceDeck.pop();
    game.chanceDeck.unshift(card);
    applyCard(room, player, card, totalDice);
    game.log.push(`সুযোগ: ${card.desc}`);
  } else if (space.type === 'community') {
    const card = game.communityDeck.pop();
    game.communityDeck.unshift(card);
    applyCard(room, player, card, totalDice);
    game.log.push(`ভাগ্য: ${card.desc}`);
  } else if (space.type === 'free_parking') {
    player.money += game.freeParkingMoney;
    game.log.push(`${player.name} টিএসসি আড্ডায় এসে ${game.freeParkingMoney} টাকা পেয়েছে!`);
    game.freeParkingMoney = 0;
  } else if (space.owner && space.owner !== player.id) {
    let rent = 0;
    if (space.type === 'property') {
      let level = space.buildings || 0;
      if (space.cafeteria) level = 5;
      rent = space.rent[level];
    } else if (space.type === 'station') {
      const owner = game.players[space.owner];
      const stationCount = owner.properties.filter(p => spaces[p].type === 'station').length;
      rent = 25 * Math.pow(2, stationCount-1); // 1:25, 2:50, 3:100, 4:200
    } else if (space.type === 'utility') {
      const owner = game.players[space.owner];
      const utilityCount = owner.properties.filter(p => spaces[p].type === 'utility').length;
      rent = utilityCount === 1 ? 4 * totalDice : 10 * totalDice;
    }
    player.money -= rent;
    game.players[space.owner].money += rent;
    game.log.push(`${player.name} ${game.players[space.owner].name} কে ${rent} টাকা ভাড়া দিয়েছে (${space.name})।`);
  }
}

function applyCard(room, player, card, dice) {
  const game = rooms[room];
  switch(card.action) {
    case 'move_to_go':
      player.position = 0;
      player.money += GO_MONEY;
      break;
    case 'move_to':
      const oldPos = player.position;
      player.position = card.pos;
      if (card.collectGo && player.position < oldPos) player.money += GO_MONEY;
      // process space again? Not now, to avoid recursion.
      break;
    case 'money':
      player.money += card.amount;
      break;
    case 'jail_card':
      player.jailCards++;
      break;
    case 'go_to_jail':
      player.position = JAIL_POS;
      player.inJail = true;
      player.jailTurns = 0;
      break;
    case 'nearest_station':
      // Find nearest station
      let stations = [5,15,25,35];
      let dist = stations.map(s => (s - player.position + 40) % 40);
      let minDist = Math.min(...dist);
      let nearest = stations[dist.indexOf(minDist)];
      player.position = nearest;
      // Rent doubled logic handled later if needed
      break;
    case 'nearest_utility':
      let utils = [12,28];
      let distU = utils.map(u => (u - player.position + 40) % 40);
      let minU = Math.min(...distU);
      player.position = utils[distU.indexOf(minU)];
      break;
    case 'give_all':
      Object.values(game.players).forEach(p => {
        if (p.id !== player.id && !p.bankrupt) {
          player.money -= card.amount;
          p.money += card.amount;
        }
      });
      break;
    case 'collect_all':
      Object.values(game.players).forEach(p => {
        if (p.id !== player.id && !p.bankrupt) {
          p.money -= card.amount;
          player.money += card.amount;
        }
      });
      break;
    case 'repair':
      let cost = 0;
      player.properties.forEach(pos => {
        const s = spaces[pos];
        if (s.type === 'property') {
          cost += (s.buildings||0) * card.perTong;
          if (s.cafeteria) cost += card.perCafe;
        }
      });
      player.money -= cost;
      break;
    case 'move_back':
      player.position = (player.position - card.steps + 40) % 40;
      break;
  }
}

function handleBankruptcy(room, player) {
  player.bankrupt = true;
  player.properties.forEach(pos => { spaces[pos].owner = null; });
  player.properties = [];
  const game = rooms[room];
  game.log.push(`${player.name} দেউলিয়া হয়ে ভার্সিটি ড্রপ করেছে!`);
}

server.listen(3000, () => console.log('Server running on port 3000'));