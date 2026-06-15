const chatWindow = document.getElementById('chatWindow');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const geoBtn = document.getElementById('geoBtn');

// const ws = new WebSocket('wss://echo-ws-service.herokuapp.com');
const ws = new WebSocket('wss://echo.websocket.org/');

let lastSentType = 'text';

function addMessage(text, type, isGeoLink) {
  const div = document.createElement('div');
  div.classList.add('message', 'message--' + type);

  if (isGeoLink) {
    const coords = text.split(',');
    const lat = parseFloat(coords[0]).toFixed(6);
    const lon = parseFloat(coords[1]).toFixed(6);
    div.innerHTML =
      '<a class="message__link" style="color: #007aff; text-decoration: underline;" ' +
      'href="https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lon + '#map=18/' + lat + '/' + lon + '" ' +
      'target="_blank">Моя геолокация на OpenStreetMap</a>';
  } else {
    div.textContent = text;
  }

  chatWindow.appendChild(div);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

ws.onopen = function () {
  console.log('WebSocket подключён');
};

ws.onmessage = function (event) {
  if (lastSentType === 'geo') {
    lastSentType = 'text';
    return;
  }
  addMessage(event.data, 'received');
};

ws.onerror = function () {
  console.log('Ошибка WebSocket');
};

sendBtn.addEventListener('click', function () {
  const text = messageInput.value.trim();
  if (!text) return;

  lastSentType = 'text';
  ws.send(text);
  addMessage(text, 'sent');
  messageInput.value = '';
});

messageInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    sendBtn.click();
  }
});

geoBtn.addEventListener('click', function () {
  if (!navigator.geolocation) {
    addMessage('Геолокация не поддерживается браузером', 'received');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    function (position) {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      const coords = lat + ',' + lon;

      lastSentType = 'geo';
      ws.send('Геолокация: ' + coords);

      addMessage(coords, 'received', true);
    },
    function (err) {
      addMessage('Ошибка геолокации: ' + err.code + ' — ' + err.message, 'received');
    }
  );
});
