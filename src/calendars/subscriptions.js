'use strict';

const crypto = require('crypto');
const { exportCalendar } = require('./ical');

const subscriptions = new Map();

function baseUrl() {
  return process.env.PUBLIC_BASE_URL || 'http://localhost:3000';
}

function feedPath(token) {
  return `/calendars/subscriptions/${token}.ics`;
}

function feedUrl(token) {
  return baseUrl() + feedPath(token);
}

function providerUrl(provider, token) {
  const encoded = encodeURIComponent(feedUrl(token));
  switch (provider) {
    case 'google':
      return `https://calendar.google.com/calendar/r?cid=${encoded}`;
    case 'outlook':
      return `https://outlook.live.com/calendar/0/addfromweb?url=${encoded}`;
    case 'yahoo':
      return `https://calendar.yahoo.com/?v=60&src=${encoded}`;
    default:
      return `webcal://${feedUrl(token).replace(/^https?:\/\//, '')}`;
  }
}

function createSubscription(userId, calendar, provider = 'webcal', ttlMs = null) {
  const token = crypto.randomBytes(16).toString('hex');
  const sub = {
    id: token,
    userId,
    calendar,
    provider,
    createdAt: new Date(),
    expiresAt: ttlMs ? new Date(Date.now() + ttlMs) : null,
    lastAccessedAt: null
  };
  subscriptions.set(token, sub);

  return {
    id: token,
    url: feedUrl(token),
    providerUrl: providerUrl(provider, token),
    expiresAt: sub.expiresAt
  };
}

function getSubscription(token) {
  const sub = subscriptions.get(token);
  if (!sub) return null;
  if (sub.expiresAt && sub.expiresAt < new Date()) {
    subscriptions.delete(token);
    return null;
  }
  sub.lastAccessedAt = new Date();
  return sub;
}

function getSubscriptionICal(token) {
  const sub = getSubscription(token);
  return sub ? exportCalendar(sub.calendar) : null;
}

function deleteSubscription(token) {
  return subscriptions.delete(token);
}

module.exports = {
  createSubscription,
  getSubscription,
  getSubscriptionICal,
  deleteSubscription
};