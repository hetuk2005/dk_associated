import React from 'react';

export default function NotificationStatus({ notification }) {
  return <p role="status" className="intake-notification">
    {notification?.status === 'sent'
      ? 'Your request is saved and the email service has accepted the notification for the chambers desk.'
      : 'Your request is saved. Email notification is pending; please call the chambers desk if your matter is urgent.'}
  </p>;
}
