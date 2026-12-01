(function () {
  'use strict';

  const STORAGE_KEY = 'repairStoNotifications';

  function getNotifications() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveNotifications(notifications) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(notifications.slice(0, 50))
    );
  }

  function showBrowserNotification(title, message) {
    if (!('Notification' in window)) return;

    if (Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: '/images/logo.png'
      });
    }
  }

  async function requestPermission() {
    if (!('Notification' in window)) {
      alert('Your browser does not support notifications.');
      return;
    }

    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }

    if (Notification.permission === 'granted') {
      alert('Browser notifications enabled!');
    } else {
      alert('Notification permission was not granted.');
    }
  }

  function addNotification(title, message, type = 'info') {
    const notifications = getNotifications();

    const notification = {
      id: Date.now(),
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };

    notifications.unshift(notification);
    saveNotifications(notifications);

    showBrowserNotification(title, message);
    renderNotifications();

    return notification;
  }

  function renderNotifications() {
    const container = document.getElementById('repairStoNotifications');
    if (!container) return;

    const notifications = getNotifications();

    container.innerHTML = '';

    if (notifications.length === 0) {
      container.textContent = 'No notifications yet.';
      return;
    }

    notifications.forEach((item) => {
      const card = document.createElement('div');
      card.className = `notification-item ${item.read ? 'read' : 'unread'}`;

      const title = document.createElement('strong');
      title.textContent = item.title;

      const message = document.createElement('p');
      message.textContent = item.message;

      const time = document.createElement('small');
      time.textContent = new Date(item.createdAt).toLocaleString();

      card.append(title, message, time);
      container.appendChild(card);
    });
  }

  function markAllAsRead() {
    const notifications = getNotifications().map((item) => ({
      ...item,
      read: true
    }));

    saveNotifications(notifications);
    renderNotifications();
  }

  function clearNotifications() {
    localStorage.removeItem(STORAGE_KEY);
    renderNotifications();
  }

  // Public notification functions
  window.RepairStoNotifications = {
    add: addNotification,
    render: renderNotifications,
    markAllAsRead,
    clear: clearNotifications,
    requestPermission,
    getAll: getNotifications
  };

  document.addEventListener('DOMContentLoaded', renderNotifications);
})();
