'use strict';

const { exportCalendar, exportEvent, toICalendar } = require('./ical');
const {
  createSubscription,
  getSubscriptionICal,
  deleteSubscription
} = require('./subscriptions');

function subscribeToCalendar(userId, calendar, provider = 'webcal') {
  if (!calendar.events) calendar.events = [];
  return createSubscription(userId, calendar, provider);
}

function subscribeToEvent(userId, event, provider = 'webcal') {
  if (!event.uid) {
    event.uid = `${event.id || 'event'}-${userId}-${Date.now()}`;
  }
  const calendar = {
    name: event.summary || event.title || 'Event',
    events: [event]
  };
  return createSubscription(userId, calendar, provider);
}

function getFeed(token) {
  return getSubscriptionICal(token);
}

function unsubscribe(token) {
  return deleteSubscription(token);
}

module.exports = {
  subscribeToCalendar,
  subscribeToEvent,
  getFeed,
  unsubscribe,
  exportCalendar,
  exportEvent,
  toICalendar
};